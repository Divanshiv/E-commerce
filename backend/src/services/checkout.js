import crypto from 'crypto';
import razorpay from '../config/razorpay.js';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import PaymentConfig from '../models/PaymentConfig.js';
import User from '../models/User.js';
import { createNewOrderNotification } from '../controllers/notification.controller.js';

// Supported checkout methods: COD, UPI, Razorpay (all methods), Card.
export const ONLINE_METHODS = ['upi', 'razorpay', 'card'];
export const ALL_METHODS = ['cod', ...ONLINE_METHODS];

// Legacy method names stored in existing PaymentConfig documents are mapped cleanly.
const LEGACY_METHOD_MAP = {
  cod: 'cod',
  upi: 'upi',
  razorpay: 'razorpay',
  card: 'card',
  google_pay: 'upi',
  phonepe: 'upi',
  paytm_wallet: 'upi',
};

export function normalizeAllowedMethods(config) {
  const raw =
    Array.isArray(config.allowedMethods) && config.allowedMethods.length
      ? config.allowedMethods
      : ALL_METHODS;
  const set = new Set();
  for (const key of raw) {
    const mapped = LEGACY_METHOD_MAP[key];
    if (mapped) set.add(mapped);
  }
  if (set.size === 0) return [...ALL_METHODS];
  if (config.codEnabled === false) set.delete('cod');
  // Razorpay Checkout is available whenever any online method is enabled.
  if (set.has('upi') || set.has('card')) set.add('razorpay');
  return ALL_METHODS.filter(m => set.has(m));
}

export function formatPrice(price) {
  return Math.round(price * 100); // rupees -> paise
}

export function httpError(message, statusCode = 400) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

export function calculateCartTotals(cartItems, couponApplied) {
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = couponApplied?.discountAmount || 0;
  const shippingCharges = subtotal - discount >= 999 ? 0 : 49;
  return { subtotal, discount, shippingCharges, total: subtotal - discount + shippingCharges };
}

export async function loadPaymentConfig() {
  let config = await PaymentConfig.findOne();
  if (!config) {
    config = await PaymentConfig.create({
      razorpayKeyId: process.env.RAZORPAY_KEY_ID || '',
      currency: 'INR',
      codEnabled: true,
      codCharges: 30,
      allowedMethods: ALL_METHODS,
    });
  }
  return config;
}

export async function validateStock(cartItems) {
  const errors = [];
  for (const item of cartItems) {
    const product = await Product.findById(item.product._id || item.product);
    if (!product) {
      errors.push(`${item.name || 'Product'} not found`);
      continue;
    }
    const sizeObj = product.sizes.find(s => s.name === item.size);
    if (!sizeObj) {
      errors.push(`${product.name} — size "${item.size}" not available`);
    } else if (sizeObj.stock < item.quantity) {
      errors.push(
        `${product.name} (${item.size}) - only ${sizeObj.stock} left, requested ${item.quantity}`,
      );
    }
  }
  if (errors.length > 0) {
    throw httpError('Stock unavailable: ' + errors.join('; '), 400);
  }
}

// Atomic stock reservation prevents overselling under concurrent checkouts.
export async function reserveStock(orderItems) {
  const reserved = [];
  try {
    for (const item of orderItems) {
      const result = await Product.updateOne(
        { _id: item.product, 'sizes.name': item.size, 'sizes.stock': { $gte: item.quantity } },
        { $inc: { 'sizes.$.stock': -item.quantity } },
      );
      if (result.modifiedCount === 0) {
        throw new Error(`Stock unavailable for ${item.name} (${item.size})`);
      }
      reserved.push(item);
    }
  } catch (err) {
    for (const item of reserved) {
      await Product.updateOne(
        { _id: item.product, 'sizes.name': item.size },
        { $inc: { 'sizes.$.stock': item.quantity } },
      );
    }
    throw err;
  }
}

export async function incrementCouponUsage(couponCode) {
  if (couponCode) {
    await Coupon.updateOne({ code: couponCode }, { $inc: { usedCount: 1 } });
  }
}

export async function clearUserCart(userId) {
  await Cart.findOneAndUpdate({ userId }, { items: [], couponApplied: null });
}

/**
 * Single idempotent completion path for paid/confirmed orders (verify API, webhook and COD).
 * Atomically claims the order so concurrent callbacks cannot double-process it.
 */
export async function finalizePaidOrder(orderId) {
  const order = await Order.findOneAndUpdate(
    { _id: orderId, 'payment.status': { $ne: 'paid' } },
    { $set: { 'payment.status': 'paid', status: 'confirmed' } },
    { new: true },
  );
  if (!order) return null;

  try {
    await reserveStock(order.items);
  } catch (stockErr) {
    // Money/collection is already confirmed; flag for manual refund/reconciliation.
    order.status = 'refund_pending';
    await order.save();
    console.error('PAID ORDER STOCK FAILURE - refund required:', order._id, stockErr.message);
    return order;
  }

  await incrementCouponUsage(order.couponApplied);
  await clearUserCart(order.user);
  const user = await User.findById(order.user).select('name email');
  if (user) await createNewOrderNotification(order, user);
  return order;
}

export function verifyRazorpaySignature(orderId, paymentId, signature, secret) {
  if (!secret || !orderId || !paymentId || !signature) return false;
  const expected = crypto.createHmac('sha256', secret).update(`${orderId}|${paymentId}`).digest();
  const received = Buffer.from(String(signature), 'hex');
  return received.length === expected.length && crypto.timingSafeEqual(received, expected);
}

/**
 * STEP 1 of checkout: create the order from the user's cart.
 * - Online methods (upi / razorpay / card): pending order + Razorpay order ID.
 *   Cart, stock, coupon and notifications are ONLY finalized after payment verification.
 * - COD: order created and confirmed immediately (stock reserved, cart cleared).
 */
export async function buildOrderForMethod({ user, address, method }) {
  if (!ALL_METHODS.includes(method)) {
    throw httpError(`Unsupported payment method: ${method}`);
  }
  const config = await loadPaymentConfig();
  const allowed = normalizeAllowedMethods(config);
  if (!allowed.includes(method)) {
    throw httpError(`Payment method "${method}" is not enabled`);
  }

  const cart = await Cart.findOne({ userId: user._id }).populate('items.product');
  if (!cart || cart.items.length === 0) {
    throw httpError('Cart is empty');
  }
  await validateStock(cart.items);

  const { subtotal, discount, shippingCharges, total } = calculateCartTotals(
    cart.items,
    cart.couponApplied,
  );
  const orderItems = cart.items.map(item => ({
    product: item.product._id,
    name: item.product.name,
    image: item.product.images?.[0]?.url || '',
    size: item.size,
    quantity: item.quantity,
    price: item.price,
  }));

  const isOnline = method !== 'cod';
  const currency = config.currency || 'INR';
  const amount = formatPrice(total);

  const order = new Order({
    user: user._id,
    items: orderItems,
    subtotal,
    discount,
    shippingCharges,
    total,
    couponApplied: cart.couponApplied?.code,
    address,
    payment: {
      method: isOnline ? 'razorpay' : 'cod',
      paymentMethod: isOnline ? method : null,
      status: 'pending',
    },
  });

  let razorpayOrder = null;
  if (isOnline) {
    razorpayOrder = await razorpay.orders.create({
      amount,
      currency,
      receipt: `${method}_${Date.now().toString(36)}`.slice(0, 40),
      notes: {
        userId: user._id.toString(),
        paymentMethod: method,
        couponCode: cart.couponApplied?.code || '',
      },
    });
    order.payment.razorpayOrderId = razorpayOrder.id;
  }
  await order.save();

  if (!isOnline) {
    await finalizePaidOrder(order._id);
  }

  return {
    order: isOnline ? order : await Order.findById(order._id),
    paymentMethod: method,
    razorpayOrderId: razorpayOrder?.id || null,
    amount,
    currency,
    keyId: config.razorpayKeyId || process.env.RAZORPAY_KEY_ID || '',
  };
}

/**
 * STEP 2 of checkout: verify Razorpay payment for an existing pending order and finalize it.
 */
export async function confirmOnlineOrder({
  order,
  razorpay_order_id,
  razorpay_payment_id,
  razorpay_signature,
}) {
  if (order.payment.method !== 'razorpay' || !order.payment.razorpayOrderId) {
    throw httpError('This order is not an online payment order');
  }
  if (razorpay_order_id !== order.payment.razorpayOrderId) {
    throw httpError('Payment order ID does not match this order');
  }
  if (
    !verifyRazorpaySignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      process.env.RAZORPAY_KEY_SECRET,
    )
  ) {
    throw httpError('Invalid payment signature');
  }
  if (order.payment.status === 'paid') {
    return { order, alreadyVerified: true };
  }

  order.payment.razorpayPaymentId = razorpay_payment_id;
  await order.save();

  const completedOrder = await finalizePaidOrder(order._id);
  return { order: completedOrder || (await Order.findById(order._id)), alreadyVerified: false };
}

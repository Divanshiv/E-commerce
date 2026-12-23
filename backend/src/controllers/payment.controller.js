import crypto from 'crypto';
import Order from '../models/Order.js';
import PaymentConfig from '../models/PaymentConfig.js';
import {
  ALL_METHODS,
  buildOrderForMethod,
  confirmOnlineOrder,
  finalizePaidOrder,
  formatPrice,
  httpError,
  loadPaymentConfig,
  normalizeAllowedMethods,
} from '../services/checkout.js';

// Public: non-sensitive payment config (four supported methods)
export const getPublicPaymentConfig = async (_req, res, next) => {
  try {
    const config = await loadPaymentConfig();
    res.json({
      success: true,
      data: {
        allowedMethods: normalizeAllowedMethods(config),
        codEnabled: config.codEnabled !== false,
        codCharges: config.codCharges,
        currency: config.currency || 'INR',
        razorpayKeyId: config.razorpayKeyId || process.env.RAZORPAY_KEY_ID || '',
      },
    });
  } catch (error) {
    next(error);
  }
};

// Admin: full config
export const getPaymentConfig = async (_req, res, next) => {
  try {
    const config = await loadPaymentConfig();
    res.json({ success: true, data: { config } });
  } catch (error) {
    next(error);
  }
};

export const updatePaymentConfig = async (req, res, next) => {
  try {
    const allowedFields = [
      'razorpayKeyId',
      'currency',
      'codEnabled',
      'codCharges',
      'allowedMethods',
      'googlePayTestId',
      'phonePeTestId',
      'testCardNumber',
      'testCardExpiry',
      'testCardCvv',
      'testCardHolder',
      'testCardType',
    ];
    let config = await PaymentConfig.findOne();
    if (!config) config = new PaymentConfig();
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) config[field] = req.body[field];
    });
    await config.save();
    res.json({ success: true, data: { config } });
  } catch (error) {
    next(error);
  }
};

// Compatibility aliases: real checkout uses /api/orders + /api/orders/:id/pay.
export const createRazorpayOrder = async (req, res, next) => {
  try {
    const result = await buildOrderForMethod({
      user: req.user,
      address: req.body.address,
      method: 'razorpay',
    });
    res.json({
      success: true,
      data: {
        razorpayOrderId: result.razorpayOrderId,
        amount: result.amount,
        currency: result.currency,
        keyId: result.keyId,
        order: result.order,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const createGooglePayOrder = async (req, res, next) => {
  try {
    const result = await buildOrderForMethod({
      user: req.user,
      address: req.body.address,
      method: 'upi',
    });
    res.json({
      success: true,
      data: {
        razorpayOrderId: result.razorpayOrderId,
        amount: result.amount,
        currency: result.currency,
        keyId: result.keyId,
        order: result.order,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const createCODOrder = async (req, res, next) => {
  try {
    const result = await buildOrderForMethod({
      user: req.user,
      address: req.body.address,
      method: 'cod',
    });
    res.status(201).json({ success: true, data: { order: result.order } });
  } catch (error) {
    next(error);
  }
};

export const verifyPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id } = req.body;
    const order = await Order.findOne({
      'payment.razorpayOrderId': razorpay_order_id,
      user: req.user._id,
    });
    if (!order) throw httpError('Order not found', 404);
    const result = await confirmOnlineOrder({ order, ...req.body });
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

// Razorpay webhook - independent confirmation path (fail closed, raw-body HMAC).
export const handleWebhook = async (req, res) => {
  try {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret) {
      console.error('RAZORPAY_WEBHOOK_SECRET is not configured; rejecting webhook');
      return res.status(500).json({ success: false, message: 'Webhook secret not configured' });
    }

    const rawBody = typeof req.rawBody === 'string' ? req.rawBody : '';
    const received = Buffer.from(String(req.headers['x-razorpay-signature'] || ''), 'hex');
    const expected = crypto.createHmac('sha256', secret).update(rawBody).digest();
    if (!rawBody || received.length !== expected.length || !crypto.timingSafeEqual(received, expected)) {
      return res.status(400).json({ success: false, message: 'Invalid webhook signature' });
    }

    const event = req.body.event;
    const payload = req.body.payload;

    switch (event) {
      case 'payment.captured': {
        const paymentId = payload.payment?.entity?.id;
        const orderId = payload.payment?.entity?.order_id;
        if (orderId && paymentId) {
          const existing = await Order.findOne({ 'payment.razorpayOrderId': orderId });
          if (existing) {
            existing.payment.razorpayPaymentId = paymentId;
            await existing.save();
            await finalizePaidOrder(existing._id);
          } else {
            console.warn('Webhook payment.captured for unknown order:', orderId);
          }
        }
        break;
      }

      case 'payment.failed': {
        const failedOrderId = payload.payment?.entity?.order_id;
        if (failedOrderId) {
          await Order.findOneAndUpdate(
            { 'payment.razorpayOrderId': failedOrderId, 'payment.status': { $ne: 'paid' } },
            { $set: { 'payment.status': 'failed' } },
          );
        }
        break;
      }

      case 'order.paid': {
        const rzpOrderId = payload.order?.entity?.id;
        if (rzpOrderId) {
          const existing = await Order.findOne({ 'payment.razorpayOrderId': rzpOrderId });
          if (existing) await finalizePaidOrder(existing._id);
          else console.warn('Webhook order.paid for unknown order:', rzpOrderId);
        }
        break;
      }

      default:
        console.log(`Unhandled webhook event: ${event}`);
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ success: false, message: 'Webhook processing failed' });
  }
};

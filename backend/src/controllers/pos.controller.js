import Product from '../models/Product.js';
import Order from '../models/Order.js';
import User from '../models/User.js';

export const posGetProducts = async (req, res) => {
  try {
    const { search, category, page = 1, limit = 50 } = req.query;
    const filter = { isActive: true };
    if (search) filter.name = { $regex: search, $options: 'i' };
    if (category) filter.category = category;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [products, total] = await Promise.all([
      Product.find(filter)
        .select('name price salePrice images sizes colors slug category')
        .sort('name')
        .skip(skip)
        .limit(parseInt(limit)),
      Product.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: { products, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const posGetCustomers = async (req, res) => {
  try {
    const { search } = req.query;
    const filter = { role: 'user' };
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }
    const customers = await User.find(filter).select('name email phone').limit(20);
    res.json({ success: true, data: customers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const posCreateCustomer = async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    const customer = await User.create({ name, email, phone, role: 'user' });
    res.status(201).json({ success: true, data: customer });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const posPlaceOrder = async (req, res) => {
  try {
    const { customerId, items, subtotal, discount, shippingCharges, total, paymentMethod, address } = req.body;

    const order = await Order.create({
      user: customerId,
      items,
      subtotal,
      discount: discount || 0,
      shippingCharges: shippingCharges || 0,
      total,
      payment: {
        method: paymentMethod || 'cod',
        status: 'paid',
      },
      address: address || {},
      status: 'confirmed',
    });

    for (const item of items) {
      if (item.size) {
        await Product.updateOne(
          { _id: item.product, 'sizes.name': item.size },
          { $inc: { 'sizes.$.stock': -item.quantity } },
        );
      }
    }

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const posGetOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('user', 'name')
      .sort('-createdAt')
      .limit(20);
    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

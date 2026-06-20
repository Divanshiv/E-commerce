import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';

export const getSalesReport = async (req, res) => {
  try {
    const { startDate, endDate, groupBy = 'day' } = req.query;
    const filter = {};
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const dateFormat = groupBy === 'month'
      ? { $dateToString: { format: '%Y-%m', date: '$createdAt' } }
      : { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } };

    const sales = await Order.aggregate([
      { $match: { ...filter, status: { $nin: ['cancelled', 'failed'] } } },
      {
        $group: {
          _id: dateFormat,
          totalSales: { $sum: 1 },
          totalRevenue: { $sum: '$total' },
          totalDiscount: { $sum: '$discount' },
          totalShipping: { $sum: '$shippingCharges' },
        },
      },
      { $sort: { _id: -1 } },
    ]);

    const totals = await Order.aggregate([
      { $match: { ...filter, status: { $nin: ['cancelled', 'failed'] } } },
      {
        $group: {
          _id: null,
          totalSales: { $sum: 1 },
          totalRevenue: { $sum: '$total' },
          totalDiscount: { $sum: '$discount' },
          totalShipping: { $sum: '$shippingCharges' },
        },
      },
    ]);

    res.json({
      success: true,
      data: {
        sales,
        summary: totals[0] || { totalSales: 0, totalRevenue: 0, totalDiscount: 0, totalShipping: 0 },
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getOrderReport = async (req, res) => {
  try {
    const { startDate, endDate, status } = req.query;
    const filter = {};
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }
    if (status && status !== 'all') filter.status = status;

    const orders = await Order.find(filter)
      .populate('user', 'name email')
      .sort('-createdAt');

    const statusBreakdown = await Order.aggregate([
      { $match: filter },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const totals = await Order.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          total: { $sum: '$total' },
          totalOrders: { $sum: 1 },
        },
      },
    ]);

    res.json({
      success: true,
      data: {
        orders,
        statusBreakdown,
        summary: totals[0] || { total: 0, totalOrders: 0 },
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getEarningReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const filter = { status: { $nin: ['cancelled', 'failed'] } };
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const earnings = await Order.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          grossRevenue: { $sum: '$total' },
          netRevenue: { $sum: { $subtract: ['$total', { $add: ['$discount', '$shippingCharges'] }] } },
          totalDiscount: { $sum: '$discount' },
          totalShipping: { $sum: '$shippingCharges' },
          orderCount: { $sum: 1 },
        },
      },
    ]);

    const monthlyEarnings = await Order.aggregate([
      { $match: filter },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          revenue: { $sum: '$total' },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: -1 } },
    ]);

    res.json({
      success: true,
      data: {
        summary: earnings[0] || { grossRevenue: 0, netRevenue: 0, totalDiscount: 0, totalShipping: 0, orderCount: 0 },
        monthly: monthlyEarnings,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getExpenseReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const filter = { expenseCategory: { $ne: null } };
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const expenses = await Order.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$expenseCategory',
          total: { $sum: { $add: ['$shippingCharges', '$discount'] } },
          count: { $sum: 1 },
        },
      },
    ]);

    const totalExpense = expenses.reduce((sum, e) => sum + e.total, 0);

    res.json({
      success: true,
      data: {
        expenses,
        totalExpense,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getSearchAnalytics = async (req, res) => {
  try {
    const { type = 'keyword' } = req.query;
    if (type === 'customer') {
      const customers = await User.aggregate([
        { $match: { role: 'user' } },
        { $sort: { createdAt: -1 } },
        { $limit: 20 },
        { $project: { name: 1, email: 1, createdAt: 1 } },
      ]);
      return res.json({ success: true, data: customers });
    }

    const topSearched = await Product.aggregate([
      { $match: { isActive: true } },
      { $sort: { 'rating.count': -1 } },
      { $limit: 20 },
      { $project: { name: 1, 'rating.count': 1 } },
    ]);

    res.json({
      success: true,
      data: topSearched,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

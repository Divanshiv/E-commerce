import Order from '../models/Order.js';
import PDFDocument from 'pdfkit';

const STATUS_FLOW = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'out_for_delivery',
  'delivered',
];

export const getOrderForAdmin = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('items.product', 'name images')
      .populate('deliveryMan', 'name phone');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updatePaymentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { 'payment.status': status },
      { new: true },
    );
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const switchPaymentMethod = async (req, res) => {
  try {
    const { method } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { 'payment.method': method },
      { new: true },
    );
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const addPaymentReferenceCode = async (req, res) => {
  try {
    const { paymentReferenceCode } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { paymentReferenceCode },
      { new: true },
    );
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateTimeSlot = async (req, res) => {
  try {
    const { timeSlot, deliveryDate, deliveryNote } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { timeSlot, deliveryDate, deliveryNote },
      { new: true },
    ).populate('timeSlot');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateShipping = async (req, res) => {
  try {
    const { shippingMethod, deliveryArea, deliveryAreaCharge } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { shippingMethod, deliveryArea, deliveryAreaCharge },
      { new: true },
    );
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const verifyOfflinePayment = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    order.offlinePaymentVerified = req.params.status === 'verified';
    if (order.offlinePaymentVerified) {
      order.payment.status = 'paid';
    }
    await order.save();
    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const generateInvoice = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('items.product', 'name');

    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=invoice-${order.orderNumber}.pdf`);
    doc.pipe(res);

    doc.fontSize(24).text('Kalaah Studio', { align: 'center' });
    doc.fontSize(10).text('INVOICE', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Order: ${order.orderNumber}`);
    doc.text(`Date: ${new Date(order.createdAt).toLocaleDateString('en-IN')}`);
    doc.text(`Customer: ${order.user?.name || 'N/A'}`);
    doc.moveDown();

    doc.fontSize(10).text('Items:', { underline: true });
    order.items.forEach((item, i) => {
      doc.text(
        `${i + 1}. ${item.name} x ${item.quantity} - ₹${(item.price * item.quantity).toLocaleString('en-IN')}`,
      );
    });

    doc.moveDown();
    doc.text(`Subtotal: ₹${order.subtotal.toLocaleString('en-IN')}`);
    doc.text(`Shipping: ₹${order.shippingCharges.toLocaleString('en-IN')}`);
    if (order.discount > 0) doc.text(`Discount: -₹${order.discount.toLocaleString('en-IN')}`);
    doc.fontSize(14).text(`Total: ₹${order.total.toLocaleString('en-IN')}`);

    doc.end();
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const exportOrders = async (req, res) => {
  try {
    const { status } = req.params;
    const filter = status && status !== 'all' ? { status } : {};
    const orders = await Order.find(filter)
      .populate('user', 'name email')
      .sort('-createdAt');

    let csv = 'Order Number,Customer,Email,Total,Status,Payment,Date\n';
    orders.forEach(o => {
      csv += `${o.orderNumber},${o.user?.name || 'N/A'},${o.user?.email || 'N/A'},${o.total},${o.status},${o.payment?.status},${new Date(o.createdAt).toISOString()}\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=orders-${status || 'all'}.csv`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

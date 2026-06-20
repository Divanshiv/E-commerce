import DeliveryMan from '../models/DeliveryMan.js';
import Order from '../models/Order.js';

export const getDeliveryMen = async (req, res) => {
  try {
    const { search, isActive, status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (status) filter.applicationStatus = status;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [deliveryMen, total] = await Promise.all([
      DeliveryMan.find(filter).sort('-createdAt').skip(skip).limit(parseInt(limit)),
      DeliveryMan.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: {
        deliveryMen,
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getDeliveryMan = async (req, res) => {
  try {
    const dm = await DeliveryMan.findById(req.params.id);
    if (!dm) return res.status(404).json({ success: false, message: 'Delivery man not found' });
    res.json({ success: true, data: dm });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createDeliveryMan = async (req, res) => {
  try {
    const dm = await DeliveryMan.create(req.body);
    res.status(201).json({ success: true, data: dm });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateDeliveryMan = async (req, res) => {
  try {
    const dm = await DeliveryMan.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!dm) return res.status(404).json({ success: false, message: 'Delivery man not found' });
    res.json({ success: true, data: dm });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteDeliveryMan = async (req, res) => {
  try {
    const dm = await DeliveryMan.findByIdAndDelete(req.params.id);
    if (!dm) return res.status(404).json({ success: false, message: 'Delivery man not found' });
    await Order.updateMany({ deliveryMan: req.params.id }, { $set: { deliveryMan: null } });
    res.json({ success: true, message: 'Delivery man deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const toggleDeliveryManStatus = async (req, res) => {
  try {
    const dm = await DeliveryMan.findById(req.params.id);
    if (!dm) return res.status(404).json({ success: false, message: 'Delivery man not found' });
    dm.isActive = !dm.isActive;
    await dm.save();
    res.json({ success: true, data: dm });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateApplicationStatus = async (req, res) => {
  try {
    const dm = await DeliveryMan.findById(req.params.id);
    if (!dm) return res.status(404).json({ success: false, message: 'Delivery man not found' });
    dm.applicationStatus = req.params.status;
    dm.isApproved = req.params.status === 'approved';
    await dm.save();
    res.json({ success: true, data: dm });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const assignToOrder = async (req, res) => {
  try {
    const { deliveryManId } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.orderId,
      {
        deliveryMan: deliveryManId,
        deliveryManAssignedAt: new Date(),
      },
      { new: true },
    ).populate('deliveryMan', 'name phone');

    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    await DeliveryMan.findByIdAndUpdate(deliveryManId, { $inc: { currentOrders: 1 } });

    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getDeliveryManReviews = async (req, res) => {
  try {
    const dm = await DeliveryMan.findById(req.params.id);
    if (!dm) return res.status(404).json({ success: false, message: 'Delivery man not found' });
    res.json({
      success: true,
      data: { rating: dm.ratings, totalDeliveries: dm.totalDeliveries },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

import FlashDeal from '../models/FlashDeal.js';
import Product from '../models/Product.js';

export const getFlashDeals = async (req, res) => {
  try {
    const { isActive } = req.query;
    const filter = {};
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const deals = await FlashDeal.find(filter)
      .populate('products.product', 'name price salePrice images slug')
      .sort('-createdAt');
    const total = await FlashDeal.countDocuments(filter);
    res.json({ success: true, data: { deals, total } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getFlashDeal = async (req, res) => {
  try {
    const deal = await FlashDeal.findById(req.params.id)
      .populate('products.product', 'name price salePrice images slug');
    if (!deal) return res.status(404).json({ success: false, message: 'Flash deal not found' });
    res.json({ success: true, data: deal });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createFlashDeal = async (req, res) => {
  try {
    const deal = await FlashDeal.create(req.body);
    res.status(201).json({ success: true, data: deal });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateFlashDeal = async (req, res) => {
  try {
    const deal = await FlashDeal.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!deal) return res.status(404).json({ success: false, message: 'Flash deal not found' });
    res.json({ success: true, data: deal });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteFlashDeal = async (req, res) => {
  try {
    const deal = await FlashDeal.findByIdAndDelete(req.params.id);
    if (!deal) return res.status(404).json({ success: false, message: 'Flash deal not found' });
    res.json({ success: true, message: 'Flash deal deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const toggleFlashDealStatus = async (req, res) => {
  try {
    const deal = await FlashDeal.findById(req.params.id);
    if (!deal) return res.status(404).json({ success: false, message: 'Flash deal not found' });
    deal.isActive = !deal.isActive;
    await deal.save();
    res.json({ success: true, data: deal });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const addFlashDealProduct = async (req, res) => {
  try {
    const deal = await FlashDeal.findById(req.params.id);
    if (!deal) return res.status(404).json({ success: false, message: 'Flash deal not found' });

    const { product, dealPrice } = req.body;
    const exists = deal.products.find(p => p.product.toString() === product);
    if (exists) return res.status(400).json({ success: false, message: 'Product already in deal' });

    deal.products.push({ product, dealPrice });
    await deal.save();
    res.json({ success: true, data: deal });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const removeFlashDealProduct = async (req, res) => {
  try {
    const deal = await FlashDeal.findById(req.params.id);
    if (!deal) return res.status(404).json({ success: false, message: 'Flash deal not found' });

    deal.products.pull({ _id: req.params.productId });
    await deal.save();
    res.json({ success: true, data: deal });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getFlashDealProducts = async (req, res) => {
  try {
    const deal = await FlashDeal.findById(req.params.id);
    if (!deal) return res.status(404).json({ success: false, message: 'Flash deal not found' });

    const productIds = deal.products.map(p => p.product);
    const products = await Product.find({ _id: { $nin: productIds }, isActive: true })
      .select('name price salePrice images slug')
      .limit(50);

    res.json({ success: true, data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

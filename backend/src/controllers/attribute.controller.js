import Attribute from '../models/Attribute.js';
import Product from '../models/Product.js';

export const getAttributes = async (req, res) => {
  try {
    const { isActive, search } = req.query;
    const filter = {};
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (search) filter.name = { $regex: search, $options: 'i' };

    const attributes = await Attribute.find(filter).sort('sortOrder');
    const total = await Attribute.countDocuments(filter);
    res.json({ success: true, data: { attributes, total } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAttribute = async (req, res) => {
  try {
    const attribute = await Attribute.findById(req.params.id);
    if (!attribute) return res.status(404).json({ success: false, message: 'Attribute not found' });
    res.json({ success: true, data: attribute });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createAttribute = async (req, res) => {
  try {
    const { name, values, isActive, sortOrder } = req.body;
    const attribute = await Attribute.create({ name, values, isActive, sortOrder });
    res.status(201).json({ success: true, data: attribute });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateAttribute = async (req, res) => {
  try {
    const { name, values, isActive, sortOrder } = req.body;
    const update = {};
    if (name !== undefined) update.name = name;
    if (values !== undefined) update.values = values;
    if (isActive !== undefined) update.isActive = isActive;
    if (sortOrder !== undefined) update.sortOrder = sortOrder;

    const attribute = await Attribute.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!attribute) return res.status(404).json({ success: false, message: 'Attribute not found' });
    res.json({ success: true, data: attribute });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteAttribute = async (req, res) => {
  try {
    const attribute = await Attribute.findByIdAndDelete(req.params.id);
    if (!attribute) return res.status(404).json({ success: false, message: 'Attribute not found' });
    await Product.updateMany(
      { 'attributes.attribute': req.params.id },
      { $pull: { attributes: { attribute: req.params.id } } },
    );
    res.json({ success: true, message: 'Attribute deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const toggleAttributeStatus = async (req, res) => {
  try {
    const attribute = await Attribute.findById(req.params.id);
    if (!attribute) return res.status(404).json({ success: false, message: 'Attribute not found' });
    attribute.isActive = !attribute.isActive;
    await attribute.save();
    res.json({ success: true, data: attribute });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

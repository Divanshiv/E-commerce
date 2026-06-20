import Currency from '../models/Currency.js';

export const getCurrencies = async (req, res) => {
  try {
    const currencies = await Currency.find().sort('name');
    const total = await Currency.countDocuments();
    res.json({ success: true, data: { currencies, total } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createCurrency = async (req, res) => {
  try {
    const { isDefault, ...rest } = req.body;
    if (isDefault) {
      await Currency.updateMany({}, { isDefault: false });
    }
    const currency = await Currency.create({ ...rest, isDefault: isDefault || false });
    res.status(201).json({ success: true, data: currency });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateCurrency = async (req, res) => {
  try {
    const { isDefault, ...rest } = req.body;
    if (isDefault) {
      await Currency.updateMany({}, { isDefault: false });
    }
    const currency = await Currency.findByIdAndUpdate(
      req.params.id,
      { ...rest, isDefault: isDefault || false },
      { new: true, runValidators: true },
    );
    if (!currency) return res.status(404).json({ success: false, message: 'Currency not found' });
    res.json({ success: true, data: currency });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteCurrency = async (req, res) => {
  try {
    const currency = await Currency.findById(req.params.id);
    if (!currency) return res.status(404).json({ success: false, message: 'Currency not found' });
    if (currency.isDefault) {
      return res.status(400).json({ success: false, message: 'Cannot delete default currency' });
    }
    await Currency.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Currency deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const setDefaultCurrency = async (req, res) => {
  try {
    await Currency.updateMany({}, { isDefault: false });
    const currency = await Currency.findByIdAndUpdate(
      req.params.id,
      { isDefault: true },
      { new: true },
    );
    if (!currency) return res.status(404).json({ success: false, message: 'Currency not found' });
    res.json({ success: true, data: currency });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

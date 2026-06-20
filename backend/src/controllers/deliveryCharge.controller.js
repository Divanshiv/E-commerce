import DeliveryCharge from '../models/DeliveryCharge.js';

export const getDeliveryChargeConfig = async (req, res) => {
  try {
    let config = await DeliveryCharge.findOne();
    if (!config) {
      config = await DeliveryCharge.create({
        chargeType: 'fixed',
        fixedCharge: 49,
        freeDeliveryThreshold: 999,
      });
    }
    res.json({ success: true, data: config });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateDeliveryChargeConfig = async (req, res) => {
  try {
    let config = await DeliveryCharge.findOne();
    if (!config) {
      config = new DeliveryCharge();
    }

    Object.assign(config, req.body);
    await config.save();
    res.json({ success: true, data: config });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const addAreaCharge = async (req, res) => {
  try {
    let config = await DeliveryCharge.findOne();
    if (!config) {
      config = new DeliveryCharge();
    }
    config.areaCharges.push(req.body);
    await config.save();
    res.status(201).json({ success: true, data: config });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateAreaCharge = async (req, res) => {
  try {
    const config = await DeliveryCharge.findOne();
    if (!config) return res.status(404).json({ success: false, message: 'Config not found' });

    const area = config.areaCharges.id(req.params.areaId);
    if (!area) return res.status(404).json({ success: false, message: 'Area charge not found' });

    Object.assign(area, req.body);
    await config.save();
    res.json({ success: true, data: config });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteAreaCharge = async (req, res) => {
  try {
    const config = await DeliveryCharge.findOne();
    if (!config) return res.status(404).json({ success: false, message: 'Config not found' });

    config.areaCharges.pull({ _id: req.params.areaId });
    await config.save();
    res.json({ success: true, data: config });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

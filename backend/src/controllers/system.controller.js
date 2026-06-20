import mongoose from 'mongoose';

export const getSystemInfo = async (req, res) => {
  try {
    const dbState = mongoose.connection.readyState;
    const dbStatus = { 0: 'disconnected', 1: 'connected', 2: 'connecting', 3: 'disconnecting' };
    res.json({
      success: true,
      data: {
        environment: process.env.NODE_ENV || 'development',
        nodeVersion: process.version,
        mongodb: dbStatus[dbState] || 'unknown',
        uptime: process.uptime(),
        memoryUsage: process.memoryUsage(),
        platform: process.platform,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const cleanDatabase = async (req, res) => {
  try {
    const { collections } = req.body;
    const db = mongoose.connection.db;
    const results = [];

    for (const col of collections) {
      try {
        const count = await db.collection(col).deleteMany({});
        results.push({ collection: col, deleted: count.deletedCount });
      } catch (err) {
        results.push({ collection: col, error: err.message });
      }
    }

    res.json({ success: true, data: results });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAIconfig = async (req, res) => {
  try {
    const AIconfiguration = await mongoose.model('AIconfiguration')?.findOne() || {};
    res.json({ success: true, data: AIconfiguration });
  } catch (error) {
    const BusinessSetting = mongoose.model('BusinessSetting');
    const data = {
      aiStatus: false,
      aiModel: 'gpt-3.5-turbo',
      aiApiKey: '',
    };
    res.json({ success: true, data });
  }
};

export const updateAIconfig = async (req, res) => {
  try {
    const BusinessSetting = mongoose.model('BusinessSetting');
    await BusinessSetting.findOneAndUpdate(
      { key: 'ai_config' },
      { value: req.body, group: 'general' },
      { upsert: true },
    );
    res.json({ success: true, message: 'AI configuration updated' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const getAddons = async (req, res) => {
  try {
    const BusinessSetting = mongoose.model('BusinessSetting');
    const addonsSetting = await BusinessSetting.findOne({ key: 'addons' });
    const addons = addonsSetting?.value || [];
    res.json({ success: true, data: addons });
  } catch (error) {
    res.json({ success: true, data: [] });
  }
};

export const toggleAddon = async (req, res) => {
  try {
    const { addonId, isActive } = req.body;
    const BusinessSetting = mongoose.model('BusinessSetting');
    const setting = await BusinessSetting.findOne({ key: 'addons' });
    const addons = setting?.value || [];

    const idx = addons.findIndex(a => a.id === addonId);
    if (idx >= 0) {
      addons[idx].isActive = isActive;
    }

    await BusinessSetting.findOneAndUpdate(
      { key: 'addons' },
      { value: addons, group: 'general' },
      { upsert: true },
    );

    res.json({ success: true, message: 'Addon status updated' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

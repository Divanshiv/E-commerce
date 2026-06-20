import PageContent from '../models/PageContent.js';

const VALID_PAGES = [
  'terms_and_conditions',
  'privacy_policy',
  'about_us',
  'faq',
  'cancellation_policy',
  'refund_policy',
  'return_policy',
];

export const getPageContent = async (req, res) => {
  try {
    const { page } = req.params;
    if (!VALID_PAGES.includes(page)) {
      return res.status(400).json({ success: false, message: 'Invalid page' });
    }
    const content = await PageContent.findOne({ page });
    if (!content) {
      return res.json({ success: true, data: { page, title: '', content: '', isActive: true } });
    }
    res.json({ success: true, data: content });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllPages = async (req, res) => {
  try {
    const pages = await PageContent.find();
    const result = VALID_PAGES.map(page => {
      const existing = pages.find(p => p.page === page);
      return existing || { page, title: '', content: '', isActive: true };
    });
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updatePageContent = async (req, res) => {
  try {
    const { page } = req.params;
    if (!VALID_PAGES.includes(page)) {
      return res.status(400).json({ success: false, message: 'Invalid page' });
    }
    const content = await PageContent.findOneAndUpdate(
      { page },
      { $set: req.body },
      { upsert: true, new: true },
    );
    res.json({ success: true, data: content });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const togglePageStatus = async (req, res) => {
  try {
    const { page } = req.params;
    const content = await PageContent.findOne({ page });
    if (!content) return res.status(404).json({ success: false, message: 'Page not found' });
    content.isActive = !content.isActive;
    await content.save();
    res.json({ success: true, data: content });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

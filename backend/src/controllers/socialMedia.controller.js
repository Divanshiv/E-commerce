import SocialMedia from '../models/SocialMedia.js';

export const getSocialMedia = async (req, res) => {
  try {
    const socials = await SocialMedia.find().sort('sortOrder');
    res.json({ success: true, data: socials });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createSocialMedia = async (req, res) => {
  try {
    const social = await SocialMedia.create(req.body);
    res.status(201).json({ success: true, data: social });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateSocialMedia = async (req, res) => {
  try {
    const social = await SocialMedia.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!social) return res.status(404).json({ success: false, message: 'Social media link not found' });
    res.json({ success: true, data: social });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteSocialMedia = async (req, res) => {
  try {
    const social = await SocialMedia.findByIdAndDelete(req.params.id);
    if (!social) return res.status(404).json({ success: false, message: 'Social media link not found' });
    res.json({ success: true, message: 'Social media link deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const toggleSocialMediaStatus = async (req, res) => {
  try {
    const social = await SocialMedia.findById(req.params.id);
    if (!social) return res.status(404).json({ success: false, message: 'Social media link not found' });
    social.isActive = !social.isActive;
    await social.save();
    res.json({ success: true, data: social });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

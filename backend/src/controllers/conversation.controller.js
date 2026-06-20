import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';

export const getConversations = async (req, res) => {
  try {
    const { status, search, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (search) filter.subject = { $regex: search, $options: 'i' };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [conversations, total] = await Promise.all([
      Conversation.find(filter)
        .populate('customer', 'name email avatar')
        .populate('order', 'orderNumber')
        .sort('-lastMessageAt')
        .skip(skip)
        .limit(parseInt(limit)),
      Conversation.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: { conversations, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getConversation = async (req, res) => {
  try {
    const conversation = await Conversation.findById(req.params.id)
      .populate('customer', 'name email avatar')
      .populate('order', 'orderNumber');
    if (!conversation) return res.status(404).json({ success: false, message: 'Conversation not found' });
    res.json({ success: true, data: conversation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMessages = async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [messages, total] = await Promise.all([
      Message.find({ conversation: req.params.id })
        .sort('-createdAt')
        .skip(skip)
        .limit(parseInt(limit)),
      Message.countDocuments({ conversation: req.params.id }),
    ]);

    // Mark admin messages as read
    await Message.updateMany(
      { conversation: req.params.id, sender: 'customer', isRead: false },
      { isRead: true },
    );
    await Conversation.findByIdAndUpdate(req.params.id, { $set: { unreadAdmin: 0 } });

    res.json({
      success: true,
      data: { messages: messages.reverse(), total },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const sendMessage = async (req, res) => {
  try {
    const { message, attachments } = req.body;
    const conversation = await Conversation.findById(req.params.id);
    if (!conversation) return res.status(404).json({ success: false, message: 'Conversation not found' });

    const msg = await Message.create({
      conversation: req.params.id,
      sender: 'admin',
      senderId: req.user?._id,
      message,
      attachments,
    });

    conversation.lastMessageAt = new Date();
    conversation.unreadCustomer = (conversation.unreadCustomer || 0) + 1;
    if (conversation.status === 'closed') conversation.status = 'open';
    await conversation.save();

    res.status(201).json({ success: true, data: msg });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const closeConversation = async (req, res) => {
  try {
    const conversation = await Conversation.findByIdAndUpdate(
      req.params.id,
      { status: 'closed' },
      { new: true },
    );
    if (!conversation) return res.status(404).json({ success: false, message: 'Conversation not found' });
    res.json({ success: true, data: conversation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

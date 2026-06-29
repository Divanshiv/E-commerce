import ChatHistory from '../models/ChatHistory.js';
import { getChatReply } from '../services/ai.service.js';
import { AppError } from '../middleware/errorHandler.js';

function generateSessionId() {
  return 'sess_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
}

export const sendMessage = async (req, res, next) => {
  try {
    const { message, conversationId, sessionId: clientSessionId } = req.body;
    if (!message || !message.trim()) {
      throw new AppError('Message is required', 400);
    }

    const user = req.user || null;
    const sessionId = clientSessionId || generateSessionId();

    let chatHistory;
    if (conversationId) {
      chatHistory = await ChatHistory.findById(conversationId);
    }
    if (!chatHistory) {
      const query = user ? { user: user._id } : { sessionId };
      chatHistory = await ChatHistory.findOne(query).sort('-updatedAt');
    }
    if (!chatHistory) {
      chatHistory = new ChatHistory({
        user: user?._id || null,
        sessionId: user ? undefined : sessionId,
      });
    }

    chatHistory.messages.push({ role: 'user', content: message.trim() });

    const history = chatHistory.messages.slice(-20, -1);
    const reply = await getChatReply(message.trim(), history, user);

    chatHistory.messages.push({ role: 'assistant', content: reply });
    await chatHistory.save();

    res.json({
      success: true,
      data: {
        reply,
        conversationId: chatHistory._id,
        sessionId: chatHistory.sessionId || sessionId,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getHistory = async (req, res, next) => {
  try {
    const user = req.user;
    const { sessionId } = req.query;

    const query = user ? { user: user._id } : { sessionId };
    const chatHistory = await ChatHistory.findOne(query).sort('-updatedAt');

    if (!chatHistory) {
      return res.json({ success: true, data: { messages: [] } });
    }

    res.json({
      success: true,
      data: {
        messages: chatHistory.messages.slice(-50),
        conversationId: chatHistory._id,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const clearHistory = async (req, res, next) => {
  try {
    const user = req.user;
    const { sessionId } = req.body;

    const query = user ? { user: user._id } : { sessionId };
    await ChatHistory.deleteOne(query);

    res.json({ success: true, message: 'Chat history cleared' });
  } catch (error) {
    next(error);
  }
};

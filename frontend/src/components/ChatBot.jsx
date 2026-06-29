import { useState, useRef, useEffect, useCallback } from 'react';
import { MessageCircle, X, Send, Bot, User, Loader2, Trash2, Sparkles } from 'lucide-react';
import api from '../lib/api';

function generateSessionId() {
  return 'sess_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
}

function formatTime(date) {
  return new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit' }).format(new Date(date));
}

const QUICK_ACTIONS = [
  'What products do you have?',
  'Shipping info',
  'Return policy',
  'Track my order',
  'Payment methods',
];

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(() => localStorage.getItem('chatSessionId') || generateSessionId());
  const messagesEndRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('chatSessionId', sessionId);
  }, [sessionId]);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([
        {
          role: 'assistant',
          content: 'Hello! 👋 Welcome to Kalaah Studio! I\'m your AI shopping assistant. How can I help you today?',
          timestamp: new Date().toISOString(),
        },
      ]);
    }
  }, [open, messages.length]);

  const sendMessage = async (text) => {
    if (!text.trim() || loading) return;

    const userMessage = { role: 'user', content: text.trim(), timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const { data } = await api.post('/chat', { message: text.trim(), sessionId });
      const reply = { role: 'assistant', content: data.data.reply, timestamp: new Date().toISOString() };
      setMessages(prev => [...prev, reply]);
      if (data.data.sessionId) setSessionId(data.data.sessionId);
    } catch {
      const errorMsg = { role: 'assistant', content: 'Sorry, I\'m having trouble connecting. Please try again later.', timestamp: new Date().toISOString() };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleQuickAction = (action) => {
    sendMessage(action);
  };

  const clearChat = async () => {
    try {
      await api.delete('/chat/history', { data: { sessionId } });
    } catch {}
    setMessages([{
      role: 'assistant',
      content: 'Chat cleared! How can I help you? 😊',
      timestamp: new Date().toISOString(),
    }]);
  };

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className={`chat-trigger ${open ? 'chat-trigger-active' : ''}`}
        aria-label="Chat with us"
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </button>

      {open && (
        <div className="chat-panel">
          <div className="chat-header">
            <div className="chat-header-left">
              <div className="chat-avatar">
                <Bot size={16} />
              </div>
              <div className="chat-header-info">
                <h3>Kalaah Assistant</h3>
                <div className="chat-status">
                  <span className="chat-status-dot" />
                  <span>Online</span>
                </div>
              </div>
            </div>
            <div className="chat-header-actions">
              <button onClick={clearChat} className="chat-header-btn" title="Clear conversation">
                <Trash2 size={15} />
              </button>
            </div>
          </div>

          <div className="chat-messages" id="chat-messages">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`chat-msg ${msg.role === 'user' ? 'chat-msg-user' : 'chat-msg-bot'}`}
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div className="chat-msg-avatar">
                  {msg.role === 'user' ? <User size={13} /> : <Sparkles size={13} />}
                </div>
                <div className="chat-msg-content">
                  <div className={`chat-bubble ${msg.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-bot'}`}>
                    {msg.content}
                  </div>
                  <span className="chat-msg-time">
                    {msg.timestamp ? formatTime(msg.timestamp) : ''}
                  </span>
                </div>
              </div>
            ))}

            {loading && (
              <div className="chat-msg chat-msg-bot">
                <div className="chat-msg-avatar">
                  <Sparkles size={13} />
                </div>
                <div className="chat-msg-content">
                  <div className="chat-bubble chat-bubble-bot chat-typing">
                    <span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {messages.length <= 2 && (
            <div className="chat-quick-actions">
              <p className="chat-quick-label">Quick questions</p>
              <div className="chat-quick-list">
                {QUICK_ACTIONS.map((action) => (
                  <button key={action} onClick={() => handleQuickAction(action)}>
                    {action}
                  </button>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="chat-input-area">
            <div className="chat-input-wrapper">
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Type a message..."
                disabled={loading}
                className="chat-input"
              />
              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="chat-send-btn"
              >
                {loading ? <Loader2 size={16} className="spinner" /> : <Send size={16} />}
              </button>
            </div>
          </form>
        </div>
      )}

      <style>{`
        .chat-trigger {
          position: fixed;
          bottom: 24px;
          right: 24px;
          z-index: 9999;
          width: 56px;
          height: 56px;
          border-radius: 50%;
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          cursor: pointer;
          background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
          box-shadow: 0 8px 32px rgba(220, 38, 38, 0.35), 0 2px 8px rgba(0, 0, 0, 0.15);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .chat-trigger:hover {
          transform: scale(1.08);
          box-shadow: 0 12px 40px rgba(220, 38, 38, 0.45);
        }
        .chat-trigger:active {
          transform: scale(0.95);
        }
        .chat-trigger::before {
          content: '';
          position: absolute;
          inset: -4px;
          border-radius: 50%;
          background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
          opacity: 0.25;
          animation: chat-pulse 2s ease-in-out infinite;
        }
        .chat-trigger-active::before {
          animation: none;
          opacity: 0;
        }
        @keyframes chat-pulse {
          0%, 100% { transform: scale(1); opacity: 0.25; }
          50% { transform: scale(1.15); opacity: 0.1; }
        }

        .chat-panel {
          position: fixed;
          bottom: 92px;
          right: 24px;
          z-index: 9998;
          width: 380px;
          max-width: calc(100vw - 48px);
          height: 580px;
          max-height: calc(100vh - 120px);
          background: #fff;
          border-radius: 16px;
          box-shadow: 0 24px 80px rgba(15, 23, 42, 0.22), 0 2px 8px rgba(0, 0, 0, 0.06);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          animation: chat-panel-in 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          transform-origin: bottom right;
        }
        @keyframes chat-panel-in {
          from { opacity: 0; transform: translateY(16px) scale(0.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .chat-header {
          background: linear-gradient(135deg, #1e1b2e 0%, #2d1b4e 50%, #1a1a2e 100%);
          padding: 16px 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-shrink: 0;
          position: relative;
          overflow: hidden;
        }
        .chat-header::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(220, 38, 38, 0.4), transparent);
        }
        .chat-header-left {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .chat-avatar {
          width: 34px;
          height: 34px;
          border-radius: 10px;
          background: linear-gradient(135deg, #dc2626, #b91c1c);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          flex-shrink: 0;
          box-shadow: 0 2px 12px rgba(220, 38, 38, 0.3);
        }
        .chat-header-info h3 {
          font-size: 14px;
          font-weight: 600;
          color: #fff;
          margin: 0;
          letter-spacing: 0.02em;
        }
        .chat-status {
          display: flex;
          align-items: center;
          gap: 5px;
          margin-top: 2px;
        }
        .chat-status span {
          font-size: 11px;
          color: rgba(255, 255, 255, 0.6);
        }
        .chat-status-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #22c55e;
          position: relative;
        }
        .chat-status-dot::after {
          content: '';
          position: absolute;
          inset: -2px;
          border-radius: 50%;
          background: #22c55e;
          opacity: 0.3;
          animation: chat-pulse-dot 2s ease-in-out infinite;
        }
        @keyframes chat-pulse-dot {
          0%, 100% { transform: scale(1); opacity: 0.3; }
          50% { transform: scale(1.5); opacity: 0; }
        }
        .chat-header-actions {
          display: flex;
          gap: 4px;
        }
        .chat-header-btn {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          border: none;
          background: rgba(255, 255, 255, 0.08);
          color: rgba(255, 255, 255, 0.5);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }
        .chat-header-btn:hover {
          background: rgba(255, 255, 255, 0.15);
          color: rgba(255, 255, 255, 0.9);
        }

        .chat-messages {
          flex: 1;
          overflow-y: auto;
          padding: 16px;
          background: #f8f7fc;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .chat-messages::-webkit-scrollbar {
          width: 4px;
        }
        .chat-messages::-webkit-scrollbar-track {
          background: transparent;
        }
        .chat-messages::-webkit-scrollbar-thumb {
          background: #d1d5db;
          border-radius: 2px;
        }

        .chat-msg {
          display: flex;
          gap: 8px;
          max-width: 88%;
          animation: chat-msg-in 0.3s ease-out both;
        }
        @keyframes chat-msg-in {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .chat-msg-user {
          align-self: flex-end;
          flex-direction: row-reverse;
        }
        .chat-msg-bot {
          align-self: flex-start;
        }
        .chat-msg-avatar {
          width: 28px;
          height: 28px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          margin-top: 4px;
        }
        .chat-msg-user .chat-msg-avatar {
          background: #fce4ec;
          color: #dc2626;
        }
        .chat-msg-bot .chat-msg-avatar {
          background: linear-gradient(135deg, #1e1b2e, #2d1b4e);
          color: #a78bfa;
        }
        .chat-msg-content {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }
        .chat-msg-user .chat-msg-content {
          align-items: flex-end;
        }
        .chat-msg-bot .chat-msg-content {
          align-items: flex-start;
        }
        .chat-bubble {
          padding: 10px 14px;
          font-size: 13px;
          line-height: 1.55;
          white-space: pre-wrap;
          word-wrap: break-word;
        }
        .chat-bubble-user {
          background: linear-gradient(135deg, #dc2626, #b91c1c);
          color: #fff;
          border-radius: 14px 14px 4px 14px;
          box-shadow: 0 2px 8px rgba(220, 38, 38, 0.2);
        }
        .chat-bubble-bot {
          background: #fff;
          color: #1e1b2e;
          border-radius: 14px 14px 14px 4px;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06), 0 2px 12px rgba(0, 0, 0, 0.04);
          border: 1px solid rgba(0, 0, 0, 0.04);
        }
        .chat-msg-time {
          font-size: 10px;
          color: #9ca3af;
          padding: 0 4px;
        }

        .chat-typing {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 14px 18px;
        }
        .typing-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #c4b5fd;
          animation: typing-bounce 1.2s ease-in-out infinite;
        }
        .typing-dot:nth-child(2) { animation-delay: 0.15s; }
        .typing-dot:nth-child(3) { animation-delay: 0.3s; }
        @keyframes typing-bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-6px); }
        }

        .chat-quick-actions {
          padding: 10px 16px 12px;
          border-top: 1px solid #f3f4f6;
          background: #fff;
        }
        .chat-quick-label {
          font-size: 10px;
          font-weight: 600;
          color: #9ca3af;
          margin: 0 0 8px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }
        .chat-quick-list {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .chat-quick-list button {
          font-size: 12px;
          padding: 6px 14px;
          border-radius: 20px;
          border: 1px solid #e5e7eb;
          background: #fff;
          color: #4b5563;
          cursor: pointer;
          transition: all 0.2s;
          white-space: nowrap;
        }
        .chat-quick-list button:hover {
          border-color: #dc2626;
          color: #dc2626;
          background: #fef2f2;
          box-shadow: 0 1px 4px rgba(220, 38, 38, 0.1);
        }

        .chat-input-area {
          padding: 12px 16px;
          border-top: 1px solid #f3f4f6;
          background: #fff;
          flex-shrink: 0;
        }
        .chat-input-wrapper {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #f3f4f6;
          border-radius: 12px;
          padding: 4px;
          transition: all 0.2s;
          border: 2px solid transparent;
        }
        .chat-input-wrapper:focus-within {
          background: #fff;
          border-color: #dc2626;
          box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.1);
        }
        .chat-input {
          flex: 1;
          border: none;
          background: transparent;
          padding: 8px 10px;
          font-size: 13px;
          outline: none;
          color: #1e1b2e;
        }
        .chat-input::placeholder {
          color: #9ca3af;
        }
        .chat-send-btn {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          border: none;
          background: linear-gradient(135deg, #dc2626, #b91c1c);
          color: #fff;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: all 0.2s;
        }
        .chat-send-btn:hover:not(:disabled) {
          transform: scale(1.05);
          box-shadow: 0 2px 12px rgba(220, 38, 38, 0.3);
        }
        .chat-send-btn:disabled {
          opacity: 0.3;
          cursor: not-allowed;
        }
        .spinner {
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 480px) {
          .chat-panel {
            right: 0;
            bottom: 0;
            width: 100vw;
            max-width: 100vw;
            height: 100vh;
            max-height: 100vh;
            border-radius: 0;
          }
          .chat-trigger {
            bottom: 16px;
            right: 16px;
          }
        }
      `}</style>
    </>
  );
}

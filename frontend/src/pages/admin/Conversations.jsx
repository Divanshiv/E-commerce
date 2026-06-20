import { useState, useEffect, useRef } from 'react';
import { MessageCircle, Search, X, Send, ChevronRight, User, ShoppingBag, Clock, CheckCheck, XCircle } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function AdminConversations() {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [msgLoading, setMsgLoading] = useState(false);
  const [newMessage, setNewMessage] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('open');
  const messagesEndRef = useRef(null);

  useEffect(() => { fetchConversations(); }, []);
  useEffect(() => { if (selected) fetchMessages(selected._id); }, [selected]);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const fetchConversations = async () => {
    try {
      const params = { status: filter === 'all' ? undefined : filter, search: search || undefined };
      const { data } = await api.get('/admin/conversations', { params });
      setConversations(data.data.conversations);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const fetchMessages = async (convId) => {
    setMsgLoading(true);
    try {
      const { data } = await api.get(`/admin/conversations/${convId}/messages`);
      setMessages(data.data.messages);
    } catch (err) { console.error(err); }
    finally { setMsgLoading(false); }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    try {
      await api.post(`/admin/conversations/${selected._id}/messages`, { message: newMessage, senderType: 'admin' });
      setNewMessage('');
      fetchMessages(selected._id);
      fetchConversations();
    } catch (err) { toast.error('Error sending message'); }
  };

  const handleClose = async () => {
    if (!window.confirm('Close this conversation?')) return;
    try {
      await api.patch(`/admin/conversations/${selected._id}/close`);
      toast.success('Conversation closed');
      setSelected(null);
      fetchConversations();
    } catch (err) { toast.error('Error closing conversation'); }
  };

  const filtered = conversations.filter(c =>
    !search || c.subject?.toLowerCase().includes(search.toLowerCase())
  );

  const formatTime = (date) => {
    const d = new Date(date);
    const now = new Date();
    const diff = now - d;
    if (diff < 86400000) return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  };

  if (loading) return <div className="admin-loading-pulse"><div className="admin-skeleton-card" style={{ height: 400 }} /></div>;

  return (
    <div className="h-[calc(100vh-7rem)] flex gap-0">
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col shrink-0">
        <div className="p-3 border-b border-gray-100">
          <div className="admin-search-wrap">
            <Search size={16} />
            <input type="text" className="admin-search-input text-sm" placeholder="Search conversations..." value={search} onChange={e => setSearch(e.target.value)} />
            {search && <button className="admin-search-clear" onClick={() => setSearch('')}><X size={14} /></button>}
          </div>
          <div className="flex gap-1 mt-2">
            {['open', 'closed', 'all'].map(f => (
              <button key={f} onClick={() => setFilter(f)} className={`text-xs px-2.5 py-1 rounded-full font-medium transition ${filter === f ? 'bg-red-100 text-red-700' : 'text-gray-500 hover:bg-gray-100'}`}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {filtered.map(conv => (
            <button key={conv._id} onClick={() => setSelected(conv)} className={`w-full text-left p-3 border-b border-gray-50 hover:bg-gray-50 transition flex items-start gap-3 ${selected?._id === conv._id ? 'bg-red-50 border-l-2 border-l-red-500' : ''}`}>
              <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center shrink-0 mt-0.5">
                <User size={16} className="text-gray-500" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-800 truncate">{conv.customer?.name || 'Unknown'}</span>
                  <span className="text-[10px] text-gray-400 shrink-0">{conv.lastMessageAt ? formatTime(conv.lastMessageAt) : ''}</span>
                </div>
                <p className="text-xs text-gray-500 truncate mt-0.5">{conv.subject || 'No subject'}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${conv.status === 'open' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {conv.status}
                  </span>
                  {conv.order && <span className="text-[10px] text-gray-400">#{conv.order.orderNumber}</span>}
                </div>
              </div>
            </button>
          ))}
          {!filtered.length && <div className="text-center text-sm text-gray-400 py-8">No conversations found</div>}
        </div>
      </div>

      <div className="flex-1 flex flex-col bg-gray-50">
        {selected ? (
          <>
            <div className="bg-white px-4 py-3 border-b border-gray-200 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                  <User size={18} className="text-gray-500" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">{selected.customer?.name || 'Unknown'}</p>
                  <p className="text-xs text-gray-400">{selected.customer?.email || ''} {selected.order ? `· Order #${selected.order.orderNumber}` : ''}</p>
                </div>
              </div>
              {selected.status === 'open' && (
                <button onClick={handleClose} className="flex items-center gap-1 text-xs text-red-600 hover:text-red-700 font-medium px-3 py-1.5 rounded-lg hover:bg-red-50 transition">
                  <XCircle size={14} /> Close
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {msgLoading ? (
                <div className="text-center text-sm text-gray-400 py-8">Loading messages...</div>
              ) : messages.length === 0 ? (
                <div className="text-center text-sm text-gray-400 py-8">No messages yet. Start the conversation.</div>
              ) : (
                messages.map(msg => (
                  <div key={msg._id} className={`flex ${msg.senderType === 'admin' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] rounded-xl px-4 py-2.5 ${msg.senderType === 'admin' ? 'bg-red-600 text-white rounded-br-sm' : 'bg-white border border-gray-200 rounded-bl-sm'}`}>
                      <p className="text-sm leading-relaxed">{msg.message}</p>
                      <p className={`text-[10px] mt-1 ${msg.senderType === 'admin' ? 'text-red-200' : 'text-gray-400'}`}>
                        {new Date(msg.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                        {msg.senderType === 'admin' && <CheckCheck size={12} className="inline ml-1" />}
                      </p>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSend} className="bg-white px-4 py-3 border-t border-gray-200 flex items-center gap-2">
              <input type="text" value={newMessage} onChange={e => setNewMessage(e.target.value)} placeholder="Type your message..." className="flex-1 border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none" />
              <button type="submit" disabled={!newMessage.trim()} className="w-10 h-10 bg-red-600 text-white rounded-lg flex items-center justify-center hover:bg-red-700 transition disabled:opacity-50">
                <Send size={16} />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-center">
            <div>
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-2xl flex items-center justify-center">
                <MessageCircle size={32} className="text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-700 mb-1">Select a Conversation</h3>
              <p className="text-sm text-gray-400">Choose a conversation from the left to view messages</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

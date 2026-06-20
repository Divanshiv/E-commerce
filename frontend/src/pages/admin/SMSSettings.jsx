import { useState, useEffect } from 'react';
import { Save, MessageSquare, Key, Lock, Send, ToggleLeft, ToggleRight } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function AdminSMSSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [config, setConfig] = useState({
    smsGateway: '', smsKey: '', smsSecret: '', smsSenderId: '', smsStatus: false,
  });

  useEffect(() => { fetchConfig(); }, []);

  const fetchConfig = async () => {
    try {
      const { data } = await api.get('/admin/settings/sms');
      setConfig(prev => ({ ...prev, ...data.data }));
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/admin/settings/sms', { settings: config });
      toast.success('SMS configuration saved');
    } catch (err) { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="admin-loading-pulse"><div className="admin-skeleton-card" style={{ height: 300 }} /></div>;

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="admin-page-title">SMS Configuration</h1>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center"><MessageSquare size={20} className="text-green-600" /></div>
            <div><h2 className="font-bold text-slate-800">SMS Gateway</h2><p className="text-xs text-gray-400">Configure SMS provider settings</p></div>
          </div>
          <button type="button" onClick={() => setConfig(f => ({ ...f, smsStatus: !f.smsStatus }))} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${config.smsStatus ? 'bg-green-500' : 'bg-gray-300'}`}>
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${config.smsStatus ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>

        <div className="space-y-4">
          <div className="admin-field"><label className="admin-label">SMS Gateway</label>
            <select className="admin-input" value={config.smsGateway} onChange={e => setConfig(f => ({ ...f, smsGateway: e.target.value }))}>
              <option value="">Select Gateway</option>
              <option value="twilio">Twilio</option>
              <option value="msg91">MSG91</option>
              <option value="fast2sms">Fast2SMS</option>
              <option value="textlocal">TextLocal</option>
              <option value="custom">Custom</option>
            </select>
          </div>
          <div className="admin-field"><label className="admin-label">API Key</label><input className="admin-input" value={config.smsKey} onChange={e => setConfig(f => ({ ...f, smsKey: e.target.value }))} placeholder="API key" /></div>
          <div className="admin-field"><label className="admin-label">API Secret</label><input className="admin-input" type="password" value={config.smsSecret} onChange={e => setConfig(f => ({ ...f, smsSecret: e.target.value }))} placeholder="••••••••" /></div>
          <div className="admin-field"><label className="admin-label">Sender ID</label><input className="admin-input" value={config.smsSenderId} onChange={e => setConfig(f => ({ ...f, smsSenderId: e.target.value }))} placeholder="KALAAH" /></div>
        </div>

        <div className="mt-4 flex items-center gap-2 text-xs text-gray-400 bg-gray-50 rounded-lg p-3">
          <Send size={14} className="text-green-500" />
          SMS status: {config.smsStatus ? 'Enabled' : 'Disabled'}
        </div>
      </div>

      <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 bg-red-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-red-700 transition disabled:opacity-50 text-sm">
        <Save size={16} /> {saving ? 'Saving...' : 'Save Settings'}
      </button>
    </div>
  );
}

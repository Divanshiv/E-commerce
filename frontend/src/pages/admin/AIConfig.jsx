import { useState, useEffect } from 'react';
import { Save, BrainCircuit, Key, Eye, EyeOff, ToggleLeft, ToggleRight } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function AdminAIConfig() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [config, setConfig] = useState({ aiStatus: false, aiModel: 'gpt-3.5-turbo', aiApiKey: '' });
  const [showKey, setShowKey] = useState(false);

  useEffect(() => { fetchConfig(); }, []);

  const fetchConfig = async () => {
    try {
      const { data } = await api.get('/admin/system/ai-config');
      if (data.data) setConfig(prev => ({ ...prev, ...data.data }));
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/admin/system/ai-config', { aiStatus: config.aiStatus, aiModel: config.aiModel, aiApiKey: config.aiApiKey });
      toast.success('AI configuration saved');
    } catch (err) { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="admin-loading-pulse"><div className="admin-skeleton-card" style={{ height: 250 }} /></div>;

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="admin-page-title">AI Configuration</h1>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center"><BrainCircuit size={20} className="text-indigo-600" /></div>
            <div><h2 className="font-bold text-slate-800">AI Assistant Settings</h2><p className="text-xs text-gray-400">Configure AI-powered features</p></div>
          </div>
          <button type="button" onClick={() => setConfig(f => ({ ...f, aiStatus: !f.aiStatus }))} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${config.aiStatus ? 'bg-green-500' : 'bg-gray-300'}`}>
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${config.aiStatus ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>

        <div className="space-y-4">
          <div className="admin-field">
            <label className="admin-label">AI Model</label>
            <select className="admin-input" value={config.aiModel} onChange={e => setConfig(f => ({ ...f, aiModel: e.target.value }))}>
              <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
              <option value="gpt-4">GPT-4</option>
              <option value="gpt-4-turbo">GPT-4 Turbo</option>
              <option value="claude-3-sonnet">Claude 3 Sonnet</option>
              <option value="claude-3-haiku">Claude 3 Haiku</option>
            </select>
          </div>
          <div className="admin-field">
            <label className="admin-label">API Key</label>
            <div className="relative">
              <input className="admin-input pr-10" type={showKey ? 'text' : 'password'} value={config.aiApiKey} onChange={e => setConfig(f => ({ ...f, aiApiKey: e.target.value }))} placeholder="sk-..." />
              <button type="button" onClick={() => setShowKey(!showKey)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 text-xs text-gray-400 bg-gray-50 rounded-lg p-3">
          <BrainCircuit size={14} className="text-indigo-500" />
          AI features: {config.aiStatus ? 'Enabled' : 'Disabled'} — Model: {config.aiModel}
        </div>
      </div>

      <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 bg-red-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-red-700 transition disabled:opacity-50 text-sm">
        <Save size={16} /> {saving ? 'Saving...' : 'Save Settings'}
      </button>
    </div>
  );
}

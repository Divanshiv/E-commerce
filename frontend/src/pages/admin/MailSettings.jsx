import { useState, useEffect } from 'react';
import { Save, Mail, Server, Lock, Shield, User, ToggleLeft, ToggleRight } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function AdminMailSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [config, setConfig] = useState({
    mailHost: '', mailPort: '587', mailUsername: '', mailPassword: '',
    mailEncryption: 'tls', mailFromAddress: '', mailFromName: '', mailStatus: false,
  });

  useEffect(() => { fetchConfig(); }, []);

  const fetchConfig = async () => {
    try {
      const { data } = await api.get('/admin/settings/mail');
      setConfig(prev => ({ ...prev, ...data.data }));
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/admin/settings/mail', { settings: config });
      toast.success('Mail configuration saved');
    } catch (err) { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="admin-loading-pulse"><div className="admin-skeleton-card" style={{ height: 300 }} /></div>;

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="admin-page-title">Mail Configuration</h1>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center"><Mail size={20} className="text-blue-600" /></div>
            <div><h2 className="font-bold text-slate-800">SMTP Settings</h2><p className="text-xs text-gray-400">Configure outgoing mail server</p></div>
          </div>
          <button type="button" onClick={() => setConfig(f => ({ ...f, mailStatus: !f.mailStatus }))} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${config.mailStatus ? 'bg-green-500' : 'bg-gray-300'}`}>
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${config.mailStatus ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="admin-field"><label className="admin-label">SMTP Host</label><input className="admin-input" value={config.mailHost} onChange={e => setConfig(f => ({ ...f, mailHost: e.target.value }))} placeholder="smtp.gmail.com" /></div>
          <div className="admin-field"><label className="admin-label">SMTP Port</label><input className="admin-input" value={config.mailPort} onChange={e => setConfig(f => ({ ...f, mailPort: e.target.value }))} placeholder="587" /></div>
          <div className="admin-field"><label className="admin-label">Username</label><input className="admin-input" value={config.mailUsername} onChange={e => setConfig(f => ({ ...f, mailUsername: e.target.value }))} placeholder="admin@example.com" /></div>
          <div className="admin-field"><label className="admin-label">Password</label><input className="admin-input" type="password" value={config.mailPassword} onChange={e => setConfig(f => ({ ...f, mailPassword: e.target.value }))} placeholder="••••••••" /></div>
          <div className="admin-field"><label className="admin-label">Encryption</label><select className="admin-input" value={config.mailEncryption} onChange={e => setConfig(f => ({ ...f, mailEncryption: e.target.value }))}><option value="tls">TLS</option><option value="ssl">SSL</option><option value="none">None</option></select></div>
          <div className="admin-field"><label className="admin-label">From Address</label><input className="admin-input" type="email" value={config.mailFromAddress} onChange={e => setConfig(f => ({ ...f, mailFromAddress: e.target.value }))} placeholder="noreply@example.com" /></div>
          <div className="admin-field"><label className="admin-label">From Name</label><input className="admin-input" value={config.mailFromName} onChange={e => setConfig(f => ({ ...f, mailFromName: e.target.value }))} placeholder="Kalaah Studio" /></div>
        </div>

        <div className="mt-4 flex items-center gap-2 text-xs text-gray-400 bg-gray-50 rounded-lg p-3">
          <Shield size={14} className="text-green-500" />
          Mail status: {config.mailStatus ? 'Enabled' : 'Disabled'}
        </div>
      </div>

      <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 bg-red-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-red-700 transition disabled:opacity-50 text-sm">
        <Save size={16} /> {saving ? 'Saving...' : 'Save Settings'}
      </button>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Save, Smartphone, Key, Clock, ToggleLeft, ToggleRight } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function AdminOTPSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [config, setConfig] = useState({ otpGateway: '', otpLength: 6, otpExpiry: 5, otpStatus: false });

  useEffect(() => { fetchConfig(); }, []);

  const fetchConfig = async () => {
    try {
      const { data } = await api.get('/admin/settings/otp');
      setConfig(prev => ({ ...prev, ...data.data }));
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/admin/settings/otp', { settings: config });
      toast.success('OTP configuration saved');
    } catch (err) { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="admin-loading-pulse"><div className="admin-skeleton-card" style={{ height: 250 }} /></div>;

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="admin-page-title">OTP Setup</h1>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center"><Smartphone size={20} className="text-purple-600" /></div>
            <div><h2 className="font-bold text-slate-800">OTP Verification</h2><p className="text-xs text-gray-400">Configure one-time password settings</p></div>
          </div>
          <button type="button" onClick={() => setConfig(f => ({ ...f, otpStatus: !f.otpStatus }))} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${config.otpStatus ? 'bg-green-500' : 'bg-gray-300'}`}>
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${config.otpStatus ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div className="admin-field">
            <label className="admin-label">OTP Gateway</label>
            <select className="admin-input" value={config.otpGateway} onChange={e => setConfig(f => ({ ...f, otpGateway: e.target.value }))}>
              <option value="">Select Gateway</option>
              <option value="twilio">Twilio</option>
              <option value="msg91">MSG91</option>
              <option value="fast2sms">Fast2SMS</option>
              <option value="custom">Custom</option>
            </select>
          </div>
          <div className="admin-field">
            <label className="admin-label">OTP Length</label>
            <input className="admin-input" type="number" min={4} max={8} value={config.otpLength} onChange={e => setConfig(f => ({ ...f, otpLength: Number(e.target.value) }))} />
          </div>
          <div className="admin-field">
            <label className="admin-label">Expiry (minutes)</label>
            <input className="admin-input" type="number" min={1} max={60} value={config.otpExpiry} onChange={e => setConfig(f => ({ ...f, otpExpiry: Number(e.target.value) }))} />
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 text-xs text-gray-400 bg-gray-50 rounded-lg p-3">
          <Smartphone size={14} className="text-purple-500" />
          OTP status: {config.otpStatus ? 'Enabled' : 'Disabled'} — Length: {config.otpLength} digits — Expires in {config.otpExpiry} min
        </div>
      </div>

      <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 bg-red-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-red-700 transition disabled:opacity-50 text-sm">
        <Save size={16} /> {saving ? 'Saving...' : 'Save Settings'}
      </button>
    </div>
  );
}

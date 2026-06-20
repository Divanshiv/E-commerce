import { useState, useEffect } from 'react';
import { Save, Shield, Key, Eye, EyeOff, ToggleLeft, ToggleRight } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function AdminRecaptchaSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [config, setConfig] = useState({ recaptchaSiteKey: '', recaptchaSecretKey: '', recaptchaStatus: false });
  const [showSecret, setShowSecret] = useState(false);

  useEffect(() => { fetchConfig(); }, []);

  const fetchConfig = async () => {
    try {
      const { data } = await api.get('/admin/settings/recaptcha');
      setConfig(prev => ({ ...prev, ...data.data }));
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/admin/settings/recaptcha', { settings: config });
      toast.success('reCAPTCHA configuration saved');
    } catch (err) { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="admin-loading-pulse"><div className="admin-skeleton-card" style={{ height: 250 }} /></div>;

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="admin-page-title">reCAPTCHA Settings</h1>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center"><Shield size={20} className="text-blue-600" /></div>
            <div><h2 className="font-bold text-slate-800">Google reCAPTCHA</h2><p className="text-xs text-gray-400">Protect forms from spam and abuse</p></div>
          </div>
          <button type="button" onClick={() => setConfig(f => ({ ...f, recaptchaStatus: !f.recaptchaStatus }))} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${config.recaptchaStatus ? 'bg-green-500' : 'bg-gray-300'}`}>
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${config.recaptchaStatus ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>

        <div className="space-y-4">
          <div className="admin-field">
            <label className="admin-label">Site Key</label>
            <input className="admin-input" value={config.recaptchaSiteKey} onChange={e => setConfig(f => ({ ...f, recaptchaSiteKey: e.target.value }))} placeholder="6Lc..." />
          </div>
          <div className="admin-field">
            <label className="admin-label">Secret Key</label>
            <div className="relative">
              <input className="admin-input pr-10" type={showSecret ? 'text' : 'password'} value={config.recaptchaSecretKey} onChange={e => setConfig(f => ({ ...f, recaptchaSecretKey: e.target.value }))} placeholder="••••••••" />
              <button type="button" onClick={() => setShowSecret(!showSecret)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showSecret ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 text-xs text-gray-400 bg-gray-50 rounded-lg p-3">
          <Shield size={14} className="text-blue-500" />
          reCAPTCHA status: {config.recaptchaStatus ? 'Enabled' : 'Disabled'}
        </div>
      </div>

      <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 bg-red-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-red-700 transition disabled:opacity-50 text-sm">
        <Save size={16} /> {saving ? 'Saving...' : 'Save Settings'}
      </button>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Save, Globe, Lock, Eye, EyeOff, ToggleLeft, ToggleRight } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function AdminSocialLoginSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [config, setConfig] = useState({
    googleClientId: '', googleClientSecret: '', googleStatus: false,
    facebookAppId: '', facebookAppSecret: '', facebookStatus: false,
    appleClientId: '', appleTeamId: '', appleKeyId: '', appleStatus: false,
  });
  const [showSecret, setShowSecret] = useState({});

  useEffect(() => { fetchConfig(); }, []);

  const fetchConfig = async () => {
    try {
      const { data } = await api.get('/admin/settings/social-login');
      setConfig(prev => ({ ...prev, ...data.data }));
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/admin/settings/social-login', { settings: config });
      toast.success('Social login configuration saved');
    } catch (err) { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  const providers = [
    {
      key: 'google', label: 'Google Login', color: 'bg-red-100', iconColor: 'text-red-600',
      fields: [
        { key: 'googleClientId', label: 'Client ID', secret: false },
        { key: 'googleClientSecret', label: 'Client Secret', secret: true },
      ],
    },
    {
      key: 'facebook', label: 'Facebook Login', color: 'bg-blue-100', iconColor: 'text-blue-600',
      fields: [
        { key: 'facebookAppId', label: 'App ID', secret: false },
        { key: 'facebookAppSecret', label: 'App Secret', secret: true },
      ],
    },
    {
      key: 'apple', label: 'Apple Login', color: 'bg-gray-100', iconColor: 'text-gray-600',
      fields: [
        { key: 'appleClientId', label: 'Service ID / Client ID', secret: false },
        { key: 'appleTeamId', label: 'Team ID', secret: false },
        { key: 'appleKeyId', label: 'Key ID', secret: false },
      ],
    },
  ];

  if (loading) return <div className="admin-loading-pulse"><div className="admin-skeleton-card" style={{ height: 300 }} /></div>;

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="admin-page-title">Social Login Settings</h1>

      {providers.map(provider => {
        const statusKey = `${provider.key}Status`;
        const isEnabled = config[statusKey];
        return (
          <div key={provider.key} className={`bg-white rounded-xl p-6 shadow-sm border border-gray-100 transition ${!isEnabled ? 'opacity-60' : ''}`}>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 ${provider.color} rounded-xl flex items-center justify-center`}>
                  <Globe size={20} className={provider.iconColor} />
                </div>
                <div><h2 className="font-bold text-slate-800">{provider.label}</h2></div>
              </div>
              <button type="button" onClick={() => setConfig(f => ({ ...f, [statusKey]: !f[statusKey] }))} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isEnabled ? 'bg-green-500' : 'bg-gray-300'}`}>
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${isEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
            <div className="space-y-4">
              {provider.fields.map(f => (
                <div key={f.key} className="admin-field">
                  <label className="admin-label">{f.label}</label>
                  <div className="relative">
                    <input className="admin-input pr-10" type={f.secret && !showSecret[f.key] ? 'password' : 'text'} value={config[f.key]} onChange={e => setConfig(prev => ({ ...prev, [f.key]: e.target.value }))} placeholder={`Enter ${f.label}`} />
                    {f.secret && (
                      <button type="button" onClick={() => setShowSecret(s => ({ ...s, [f.key]: !s[f.key] }))} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                        {showSecret[f.key] ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 bg-red-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-red-700 transition disabled:opacity-50 text-sm">
        <Save size={16} /> {saving ? 'Saving...' : 'Save Settings'}
      </button>
    </div>
  );
}

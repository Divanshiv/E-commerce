import { useState, useEffect } from 'react';
import { Save, MapPin, Key, ToggleLeft, ToggleRight } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function AdminThirdPartySettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [config, setConfig] = useState({ googleMapKey: '', googleMapStatus: false });

  useEffect(() => { fetchConfig(); }, []);

  const fetchConfig = async () => {
    try {
      const { data } = await api.get('/admin/settings/third-party');
      setConfig(prev => ({ ...prev, ...data.data }));
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/admin/settings/third-party', { settings: config });
      toast.success('Third-party configuration saved');
    } catch (err) { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="admin-loading-pulse"><div className="admin-skeleton-card" style={{ height: 200 }} /></div>;

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="admin-page-title">Third Party APIs</h1>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center"><MapPin size={20} className="text-green-600" /></div>
            <div><h2 className="font-bold text-slate-800">Google Maps</h2><p className="text-xs text-gray-400">Google Maps API for location services</p></div>
          </div>
          <button type="button" onClick={() => setConfig(f => ({ ...f, googleMapStatus: !f.googleMapStatus }))} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${config.googleMapStatus ? 'bg-green-500' : 'bg-gray-300'}`}>
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${config.googleMapStatus ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>

        <div className="admin-field">
          <label className="admin-label">Google Maps API Key</label>
          <input className="admin-input" value={config.googleMapKey} onChange={e => setConfig(f => ({ ...f, googleMapKey: e.target.value }))} placeholder="AIza..." />
          <p className="text-xs text-gray-400 mt-1">Get from Google Cloud Console → APIs & Services → Credentials</p>
        </div>

        <div className="mt-4 flex items-center gap-2 text-xs text-gray-400 bg-gray-50 rounded-lg p-3">
          <MapPin size={14} className="text-green-500" />
          Google Maps status: {config.googleMapStatus ? 'Enabled' : 'Disabled'}
        </div>
      </div>

      <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 bg-red-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-red-700 transition disabled:opacity-50 text-sm">
        <Save size={16} /> {saving ? 'Saving...' : 'Save Settings'}
      </button>
    </div>
  );
}

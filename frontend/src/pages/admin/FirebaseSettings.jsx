import { useState, useEffect } from 'react';
import { Save, Fingerprint, Key, Globe, Database, HardDrive, Cloud, Monitor } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function AdminFirebaseSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [config, setConfig] = useState({
    firebaseServerKey: '', firebaseSenderId: '', firebaseApiKey: '',
    firebaseAuthDomain: '', firebaseProjectId: '', firebaseStorageBucket: '',
    firebaseMessagingSenderId: '', firebaseAppId: '',
  });

  useEffect(() => { fetchConfig(); }, []);

  const fetchConfig = async () => {
    try {
      const { data } = await api.get('/admin/settings/firebase');
      setConfig(prev => ({ ...prev, ...data.data }));
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/admin/settings/firebase', { settings: config });
      toast.success('Firebase configuration saved');
    } catch (err) { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="admin-loading-pulse"><div className="admin-skeleton-card" style={{ height: 300 }} /></div>;

  const fields = [
    { key: 'firebaseServerKey', label: 'Server Key', icon: Key, type: 'password' },
    { key: 'firebaseSenderId', label: 'Sender ID', icon: Fingerprint },
    { key: 'firebaseApiKey', label: 'API Key', icon: Key, type: 'password' },
    { key: 'firebaseAuthDomain', label: 'Auth Domain', icon: Globe },
    { key: 'firebaseProjectId', label: 'Project ID', icon: Database },
    { key: 'firebaseStorageBucket', label: 'Storage Bucket', icon: HardDrive },
    { key: 'firebaseMessagingSenderId', label: 'Messaging Sender ID', icon: Cloud },
    { key: 'firebaseAppId', label: 'App ID', icon: Monitor },
  ];

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="admin-page-title">Firebase Configuration</h1>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center"><Fingerprint size={20} className="text-orange-600" /></div>
          <div><h2 className="font-bold text-slate-800">Firebase Cloud Messaging</h2><p className="text-xs text-gray-400">Configure Firebase for push notifications</p></div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {fields.map(f => (
            <div key={f.key} className="admin-field">
              <label className="admin-label">{f.label}</label>
              <input className="admin-input" type={f.type || 'text'} value={config[f.key]} onChange={e => setConfig(prev => ({ ...prev, [f.key]: e.target.value }))} placeholder={`Enter ${f.label}`} />
            </div>
          ))}
        </div>

        <div className="mt-4 text-xs text-gray-400 bg-blue-50 rounded-lg p-3 flex items-center gap-2">
          <Globe size={14} className="text-blue-500" />
          Get these values from Firebase Console → Project Settings → Cloud Messaging
        </div>
      </div>

      <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 bg-red-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-red-700 transition disabled:opacity-50 text-sm">
        <Save size={16} /> {saving ? 'Saving...' : 'Save Settings'}
      </button>
    </div>
  );
}

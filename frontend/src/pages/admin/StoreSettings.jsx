import { useState, useEffect } from 'react';
import { Save, Store, Mail, Phone, MapPin, Globe, Clock, Languages, ShoppingBag, Users, Package, ToggleLeft, ToggleRight } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function AdminStoreSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [config, setConfig] = useState({
    storeName: '', storeEmail: '', storePhone: '', storeAddress: '',
    storeLogo: '', storeFavicon: '', currency: 'INR', currencySymbol: '₹',
    timezone: 'Asia/Kolkata', language: 'en',
    productSetup: false, orderSetup: false, customerSetup: false,
    selfPickup: false, guestCheckout: true,
    phoneVerification: false, emailVerification: false,
    maintenanceMode: false,
  });

  useEffect(() => { fetchConfig(); }, []);

  const fetchConfig = async () => {
    try {
      const { data } = await api.get('/admin/settings/store');
      setConfig(data.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/admin/settings/store', { settings: config });
      toast.success('Store settings saved');
    } catch (err) { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="admin-loading-pulse"><div className="admin-skeleton-card" style={{ height: 300 }} /></div>;

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="admin-page-title">Store Setup</h1>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center"><Store size={20} className="text-red-600" /></div>
          <div><h2 className="font-bold text-slate-800">Store Information</h2><p className="text-xs text-gray-400">Basic store details</p></div>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="admin-field"><label className="admin-label">Store Name</label><input className="admin-input" value={config.storeName} onChange={e => setConfig(f => ({ ...f, storeName: e.target.value }))} placeholder="Kalaah Studio" /></div>
          <div className="admin-field"><label className="admin-label">Store Email</label><input className="admin-input" type="email" value={config.storeEmail} onChange={e => setConfig(f => ({ ...f, storeEmail: e.target.value }))} placeholder="hello@kalaah.studio" /></div>
          <div className="admin-field"><label className="admin-label">Store Phone</label><input className="admin-input" value={config.storePhone} onChange={e => setConfig(f => ({ ...f, storePhone: e.target.value }))} placeholder="+91 98765 43210" /></div>
          <div className="admin-field"><label className="admin-label">Store Address</label><input className="admin-input" value={config.storeAddress} onChange={e => setConfig(f => ({ ...f, storeAddress: e.target.value }))} placeholder="123, Main Street, Mumbai" /></div>
          <div className="admin-field"><label className="admin-label">Logo URL</label><input className="admin-input" value={config.storeLogo} onChange={e => setConfig(f => ({ ...f, storeLogo: e.target.value }))} placeholder="https://..." /></div>
          <div className="admin-field"><label className="admin-label">Favicon URL</label><input className="admin-input" value={config.storeFavicon} onChange={e => setConfig(f => ({ ...f, storeFavicon: e.target.value }))} placeholder="https://..." /></div>
          <div className="admin-field"><label className="admin-label">Currency</label><input className="admin-input" value={config.currency} onChange={e => setConfig(f => ({ ...f, currency: e.target.value }))} placeholder="INR" /></div>
          <div className="admin-field"><label className="admin-label">Currency Symbol</label><input className="admin-input" value={config.currencySymbol} onChange={e => setConfig(f => ({ ...f, currencySymbol: e.target.value }))} placeholder="₹" /></div>
          <div className="admin-field"><label className="admin-label">Timezone</label><input className="admin-input" value={config.timezone} onChange={e => setConfig(f => ({ ...f, timezone: e.target.value }))} placeholder="Asia/Kolkata" /></div>
          <div className="admin-field"><label className="admin-label">Language</label><input className="admin-input" value={config.language} onChange={e => setConfig(f => ({ ...f, language: e.target.value }))} placeholder="en" /></div>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center"><Package size={20} className="text-amber-600" /></div>
          <div><h2 className="font-bold text-slate-800">Feature Toggles</h2><p className="text-xs text-gray-400">Enable or disable store features</p></div>
        </div>
        <div className="space-y-4">
          {[
            { key: 'selfPickup', label: 'Self Pickup', desc: 'Allow customers to pick up orders in-store', icon: MapPin },
            { key: 'guestCheckout', label: 'Guest Checkout', desc: 'Allow checkout without account', icon: Users },
            { key: 'productSetup', label: 'Product Setup', desc: 'Initial product setup completed', icon: Package },
            { key: 'orderSetup', label: 'Order Setup', desc: 'Initial order setup completed', icon: ShoppingBag },
            { key: 'customerSetup', label: 'Customer Setup', desc: 'Initial customer setup completed', icon: Users },
            { key: 'phoneVerification', label: 'Phone Verification', desc: 'Require phone OTP verification', icon: Phone },
            { key: 'emailVerification', label: 'Email Verification', desc: 'Require email verification', icon: Mail },
            { key: 'maintenanceMode', label: 'Maintenance Mode', desc: 'Put store in maintenance mode', icon: Globe },
          ].map(toggle => (
            <div key={toggle.key} className="flex items-center justify-between py-2 px-4 rounded-lg hover:bg-gray-50 transition">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center"><toggle.icon size={16} className="text-gray-500" /></div>
                <div><p className="text-sm font-medium text-slate-700">{toggle.label}</p><p className="text-xs text-gray-400">{toggle.desc}</p></div>
              </div>
              <button type="button" onClick={() => setConfig(f => ({ ...f, [toggle.key]: !f[toggle.key] }))} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${config[toggle.key] ? 'bg-green-500' : 'bg-gray-300'}`}>
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${config[toggle.key] ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 bg-red-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-red-700 transition disabled:opacity-50 text-sm">
        <Save size={16} /> {saving ? 'Saving...' : 'Save Settings'}
      </button>
    </div>
  );
}

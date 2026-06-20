import { useState, useEffect } from 'react';
import { Puzzle, ToggleLeft, ToggleRight, RefreshCw } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function AdminAddons() {
  const [addons, setAddons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAddons(); }, []);

  const fetchAddons = async () => {
    try {
      const { data } = await api.get('/admin/system/addons');
      setAddons(data.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleToggle = async (addonId, currentStatus) => {
    try {
      await api.post('/admin/system/addons/toggle', { addonId, isActive: !currentStatus });
      toast.success('Addon status updated');
      fetchAddons();
    } catch (err) { toast.error('Error toggling addon'); }
  };

  if (loading) return <div className="admin-loading-pulse"><div className="admin-skeleton-card" style={{ height: 200 }} /></div>;

  return (
    <div className="space-y-6">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Addons</h1>
          <p className="admin-page-subtitle">{addons.length} addons installed</p>
        </div>
        <button className="admin-btn-secondary" onClick={fetchAddons}><RefreshCw size={16} /> Refresh</button>
      </div>

      {addons.length === 0 ? (
        <div className="admin-card p-12">
          <div className="admin-empty-state text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-2xl flex items-center justify-center">
              <Puzzle size={32} className="text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-700 mb-2">No Addons Installed</h3>
            <p className="text-sm text-gray-400 max-w-md mx-auto">Addons extend the functionality of your store. Install addons from the marketplace to get started.</p>
          </div>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {addons.map(addon => (
            <div key={addon.id || addon._id} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${addon.isActive ? 'bg-green-100' : 'bg-gray-100'}`}>
                    <Puzzle size={20} className={addon.isActive ? 'text-green-600' : 'text-gray-400'} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-800 text-sm">{addon.name}</h3>
                    <p className="text-xs text-gray-400">{addon.version || 'v1.0'}</p>
                  </div>
                </div>
                <button type="button" onClick={() => handleToggle(addon.id || addon._id, addon.isActive)} className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors flex-shrink-0 ${addon.isActive ? 'bg-green-500' : 'bg-gray-300'}`}>
                  <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-sm transition-transform ${addon.isActive ? 'translate-x-[18px]' : 'translate-x-0.5'}`} />
                </button>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed">{addon.description || 'No description available'}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Save, MapPin, Plus, Edit2, Trash2, X, Check, IndianRupee, Gauge } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function AdminDeliveryCharge() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [config, setConfig] = useState({
    chargeType: 'fixed', fixedCharge: 49, perKmCharge: 10, baseKm: 5,
    areaCharges: [], freeDeliveryThreshold: 999, isActive: true,
  });
  const [showAreaModal, setShowAreaModal] = useState(false);
  const [editingArea, setEditingArea] = useState(null);
  const [areaForm, setAreaForm] = useState({ areaName: '', charge: 50 });

  useEffect(() => { fetchConfig(); }, []);

  const fetchConfig = async () => {
    try {
      const { data } = await api.get('/admin/delivery-charge');
      setConfig(data.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await api.put('/admin/delivery-charge', {
        chargeType: config.chargeType, fixedCharge: config.fixedCharge,
        perKmCharge: config.perKmCharge, baseKm: config.baseKm,
        freeDeliveryThreshold: config.freeDeliveryThreshold, isActive: config.isActive,
      });
      setConfig(data.data);
      toast.success('Delivery charge config saved');
    } catch (err) { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  const openAddArea = () => { setEditingArea(null); setAreaForm({ areaName: '', charge: 50 }); setShowAreaModal(true); };

  const openEditArea = (area) => { setEditingArea(area); setAreaForm({ areaName: area.areaName, charge: area.charge }); setShowAreaModal(true); };

  const handleAreaSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingArea) {
        const { data } = await api.put(`/admin/delivery-charge/areas/${editingArea._id}`, areaForm);
        setConfig(data.data);
        toast.success('Area charge updated');
      } else {
        const { data } = await api.post('/admin/delivery-charge/areas', areaForm);
        setConfig(data.data);
        toast.success('Area charge added');
      }
      setShowAreaModal(false);
    } catch (err) { toast.error('Error saving area charge'); }
  };

  const handleDeleteArea = async (areaId) => {
    if (!window.confirm('Delete this area charge?')) return;
    try {
      const { data } = await api.delete(`/admin/delivery-charge/areas/${areaId}`);
      setConfig(data.data);
      toast.success('Area charge deleted');
    } catch (err) { toast.error('Error deleting'); }
  };

  if (loading) return <div className="admin-loading-pulse"><div className="admin-skeleton-card" style={{ height: 300 }} /></div>;

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="admin-page-title">Delivery Charge Configuration</h1>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center"><MapPin size={20} className="text-blue-600" /></div>
          <div><h2 className="font-bold text-slate-800">Charge Settings</h2><p className="text-xs text-gray-400">Configure delivery pricing</p></div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="admin-field">
            <label className="admin-label">Charge Type</label>
            <select className="admin-input" value={config.chargeType} onChange={e => setConfig(f => ({ ...f, chargeType: e.target.value }))}>
              <option value="fixed">Fixed Rate</option>
              <option value="kilometer_wise">Per Kilometer</option>
              <option value="area_wise">Area Based</option>
            </select>
          </div>
          <div className="admin-field">
            <label className="admin-label">Free Delivery Threshold (₹)</label>
            <input className="admin-input" type="number" value={config.freeDeliveryThreshold} onChange={e => setConfig(f => ({ ...f, freeDeliveryThreshold: Number(e.target.value) }))} />
          </div>
          {config.chargeType === 'fixed' && (
            <div className="admin-field">
              <label className="admin-label">Fixed Charge (₹)</label>
              <input className="admin-input" type="number" value={config.fixedCharge} onChange={e => setConfig(f => ({ ...f, fixedCharge: Number(e.target.value) }))} />
            </div>
          )}
          {config.chargeType === 'kilometer_wise' && (
            <>
              <div className="admin-field">
                <label className="admin-label">Per Km Charge (₹)</label>
                <input className="admin-input" type="number" step="0.5" value={config.perKmCharge} onChange={e => setConfig(f => ({ ...f, perKmCharge: Number(e.target.value) }))} />
              </div>
              <div className="admin-field">
                <label className="admin-label">Base Km (free)</label>
                <input className="admin-input" type="number" value={config.baseKm} onChange={e => setConfig(f => ({ ...f, baseKm: Number(e.target.value) }))} />
              </div>
            </>
          )}
        </div>

        <button onClick={handleSave} disabled={saving} className="mt-6 flex items-center gap-2 bg-red-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-red-700 transition disabled:opacity-50 text-sm">
          <Save size={16} /> {saving ? 'Saving...' : 'Save Config'}
        </button>
      </div>

      {config.chargeType === 'area_wise' && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center"><MapPin size={20} className="text-green-600" /></div>
              <div><h2 className="font-bold text-slate-800">Area-wise Charges</h2><p className="text-xs text-gray-400">{(config.areaCharges || []).length} areas configured</p></div>
            </div>
            <button className="admin-btn-primary" onClick={openAddArea}><Plus size={16} /> Add Area</button>
          </div>

          {(config.areaCharges || []).length === 0 ? (
            <div className="admin-empty-state py-8 text-center text-sm text-gray-400">No area charges configured yet</div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr><th>Area Name</th><th>Charge (₹)</th><th>Status</th><th className="text-right">Actions</th></tr>
                </thead>
                <tbody>
                  {config.areaCharges.map(area => (
                    <tr key={area._id}>
                      <td><span className="text-sm font-medium">{area.areaName}</span></td>
                      <td><span className="text-sm">₹{area.charge}</span></td>
                      <td><span className={`admin-badge ${area.isActive !== false ? 'admin-badge-success' : 'admin-badge-muted'}`}>{area.isActive !== false ? 'Active' : 'Inactive'}</span></td>
                      <td className="text-right">
                        <button className="admin-icon-btn" onClick={() => openEditArea(area)}><Edit2 size={16} /></button>
                        <button className="admin-icon-btn admin-icon-btn-danger" onClick={() => handleDeleteArea(area._id)}><Trash2 size={16} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {showAreaModal && (
        <div className="admin-modal-overlay" onClick={() => setShowAreaModal(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>{editingArea ? 'Edit Area Charge' : 'Add Area Charge'}</h3>
              <button className="admin-modal-close" onClick={() => setShowAreaModal(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleAreaSubmit}>
              <div className="admin-modal-body">
                <div className="admin-field">
                  <label className="admin-label">Area Name</label>
                  <input className="admin-input" value={areaForm.areaName} onChange={e => setAreaForm(f => ({ ...f, areaName: e.target.value }))} required placeholder="e.g. Andheri West" />
                </div>
                <div className="admin-field">
                  <label className="admin-label">Delivery Charge (₹)</label>
                  <input className="admin-input" type="number" value={areaForm.charge} onChange={e => setAreaForm(f => ({ ...f, charge: Number(e.target.value) }))} required min={0} />
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="admin-btn-secondary" onClick={() => setShowAreaModal(false)}>Cancel</button>
                <button type="submit" className="admin-btn-primary"><Check size={16} /> {editingArea ? 'Update' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Globe, Plus, Edit2, Trash2, Search, X, Check, Star, ToggleLeft, ToggleRight } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function AdminCurrencies() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', code: '', symbol: '', symbolPosition: 'before', exchangeRate: 1, isDefault: false });

  useEffect(() => { fetchItems(); }, []);

  const fetchItems = async () => {
    try {
      const { data } = await api.get('/admin/currencies');
      setItems(data.data.currencies);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', code: '', symbol: '', symbolPosition: 'before', exchangeRate: 1, isDefault: false });
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({ name: item.name, code: item.code, symbol: item.symbol, symbolPosition: item.symbolPosition || 'before', exchangeRate: item.exchangeRate, isDefault: item.isDefault });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/admin/currencies/${editing._id}`, form);
        toast.success('Currency updated');
      } else {
        await api.post('/admin/currencies', form);
        toast.success('Currency created');
      }
      setShowModal(false);
      fetchItems();
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this currency?')) return;
    try {
      await api.delete(`/admin/currencies/${id}`);
      toast.success('Deleted');
      fetchItems();
    } catch (err) { toast.error('Error deleting'); }
  };

  const handleSetDefault = async (id) => {
    try {
      await api.patch(`/admin/currencies/${id}/default`);
      toast.success('Default currency updated');
      fetchItems();
    } catch (err) { toast.error('Error setting default'); }
  };

  const filtered = items.filter(i =>
    i.name.toLowerCase().includes(search.toLowerCase()) ||
    i.code.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="admin-loading-pulse"><div className="admin-skeleton-card" style={{ height: 200 }} /></div>;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Currencies</h1>
          <p className="admin-page-subtitle">{items.length} currencies configured</p>
        </div>
        <button className="admin-btn-primary" onClick={openCreate}><Plus size={18} /> Add Currency</button>
      </div>

      <div className="admin-card">
        <div className="admin-card-toolbar">
          <div className="admin-search-wrap">
            <Search size={18} />
            <input type="text" className="admin-search-input" placeholder="Search currencies..." value={search} onChange={e => setSearch(e.target.value)} />
            {search && <button className="admin-search-clear" onClick={() => setSearch('')}><X size={16} /></button>}
          </div>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Currency</th>
                <th>Code</th>
                <th>Symbol</th>
                <th>Symbol Position</th>
                <th>Exchange Rate</th>
                <th>Default</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(item => (
                <tr key={item._id}>
                  <td>
                    <div className="admin-cell-flex">
                      <div className="admin-cell-icon bg-teal-100"><Globe size={18} className="text-teal-600" /></div>
                      <span className="admin-cell-title">{item.name}</span>
                    </div>
                  </td>
                  <td><span className="text-sm font-mono font-semibold">{item.code}</span></td>
                  <td><span className="text-xl font-semibold">{item.symbol}</span></td>
                  <td><span className="text-sm capitalize">{item.symbolPosition}</span></td>
                  <td><span className="text-sm">{item.exchangeRate}</span></td>
                  <td>
                    {item.isDefault ? (
                      <span className="admin-badge admin-badge-warning"><Star size={12} /> Default</span>
                    ) : (
                      <span className="text-sm text-gray-400">—</span>
                    )}
                  </td>
                  <td>
                    <span className={`admin-badge ${item.isActive !== false ? 'admin-badge-success' : 'admin-badge-muted'}`}>
                      {item.isActive !== false ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="text-right">
                    {!item.isDefault && (
                      <button className="admin-icon-btn" onClick={() => handleSetDefault(item._id)} title="Set as default"><Star size={16} /></button>
                    )}
                    <button className="admin-icon-btn" onClick={() => openEdit(item)} title="Edit"><Edit2 size={16} /></button>
                    <button className="admin-icon-btn admin-icon-btn-danger" onClick={() => handleDelete(item._id)} title="Delete" disabled={item.isDefault}><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
              {!filtered.length && <tr><td colSpan={8} className="admin-empty-cell">No currencies found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>{editing ? 'Edit Currency' : 'Add Currency'}</h3>
              <button className="admin-modal-close" onClick={() => setShowModal(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="admin-modal-body">
                <div className="grid grid-cols-2 gap-4">
                  <div className="admin-field">
                    <label className="admin-label">Currency Name</label>
                    <input className="admin-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required placeholder="e.g. Indian Rupee" />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Code</label>
                    <input className="admin-input" value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} required placeholder="INR" maxLength={3} />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Symbol</label>
                    <input className="admin-input" value={form.symbol} onChange={e => setForm(f => ({ ...f, symbol: e.target.value }))} required placeholder="₹" />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Symbol Position</label>
                    <select className="admin-input" value={form.symbolPosition} onChange={e => setForm(f => ({ ...f, symbolPosition: e.target.value }))}>
                      <option value="before">Before (₹100)</option>
                      <option value="after">After (100₹)</option>
                    </select>
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Exchange Rate (to base)</label>
                    <input className="admin-input" type="number" step="0.01" value={form.exchangeRate} onChange={e => setForm(f => ({ ...f, exchangeRate: Number(e.target.value) }))} required />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Set as Default</label>
                    <label className="flex items-center gap-2 cursor-pointer mt-2">
                      <input type="checkbox" checked={form.isDefault} onChange={e => setForm(f => ({ ...f, isDefault: e.target.checked }))} className="rounded border-gray-300 text-red-600 focus:ring-red-500" />
                      <span className="text-sm text-gray-600">Make this the default currency</span>
                    </label>
                  </div>
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="admin-btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="admin-btn-primary"><Check size={16} /> {editing ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Clock, Plus, Edit2, Trash2, Search, X, Check, ToggleLeft, ToggleRight } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function AdminTimeSlots() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', startTime: '', endTime: '', maxOrders: 50, sortOrder: 0 });

  useEffect(() => { fetchItems(); }, []);

  const fetchItems = async () => {
    try {
      const { data } = await api.get('/admin/time-slots');
      setItems(data.data?.slots || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', startTime: '', endTime: '', maxOrders: 50, sortOrder: 0 });
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({ name: item.name, startTime: item.startTime, endTime: item.endTime, maxOrders: item.maxOrders, sortOrder: item.sortOrder || 0 });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/admin/time-slots/${editing._id}`, form);
        toast.success('Updated');
      } else {
        await api.post('/admin/time-slots', form);
        toast.success('Created');
      }
      setShowModal(false);
      fetchItems();
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this time slot?')) return;
    try {
      await api.delete(`/admin/time-slots/${id}`);
      toast.success('Deleted');
      fetchItems();
    } catch (err) { toast.error('Error deleting'); }
  };

  const handleToggle = async (id) => {
    try {
      await api.patch(`/admin/time-slots/${id}/toggle`);
      fetchItems();
    } catch (err) { toast.error('Error toggling'); }
  };

  const filtered = items.filter(i =>
    i.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="admin-loading-pulse"><div className="admin-skeleton-card" style={{ height: 200 }} /></div>;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Time Slots</h1>
          <p className="admin-page-subtitle">{items.length} delivery time slots</p>
        </div>
        <button className="admin-btn-primary" onClick={openCreate}><Plus size={18} /> Add Time Slot</button>
      </div>

      <div className="admin-card">
        <div className="admin-card-toolbar">
          <div className="admin-search-wrap">
            <Search size={18} />
            <input type="text" className="admin-search-input" placeholder="Search slots..." value={search} onChange={e => setSearch(e.target.value)} />
            {search && <button className="admin-search-clear" onClick={() => setSearch('')}><X size={16} /></button>}
          </div>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Time</th>
                <th>Max Orders</th>
                <th>Sort Order</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(item => (
                <tr key={item._id}>
                  <td>
                    <div className="admin-cell-flex">
                      <div className="admin-cell-icon bg-blue-100"><Clock size={18} className="text-blue-600" /></div>
                      <span className="admin-cell-title">{item.name}</span>
                    </div>
                  </td>
                  <td><span className="text-sm font-medium">{item.startTime} — {item.endTime}</span></td>
                  <td><span className="text-sm">{item.maxOrders}</span></td>
                  <td><span className="text-sm">{item.sortOrder}</span></td>
                  <td>
                    <span className={`admin-badge ${item.isActive !== false ? 'admin-badge-success' : 'admin-badge-muted'}`}>
                      {item.isActive !== false ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="text-right">
                    <button className="admin-icon-btn" onClick={() => handleToggle(item._id)} title="Toggle">{item.isActive !== false ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}</button>
                    <button className="admin-icon-btn" onClick={() => openEdit(item)} title="Edit"><Edit2 size={16} /></button>
                    <button className="admin-icon-btn admin-icon-btn-danger" onClick={() => handleDelete(item._id)} title="Delete"><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
              {!filtered.length && <tr><td colSpan={6} className="admin-empty-cell">No time slots found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>{editing ? 'Edit Time Slot' : 'Add Time Slot'}</h3>
              <button className="admin-modal-close" onClick={() => setShowModal(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="admin-modal-body">
                <div className="admin-field">
                  <label className="admin-label">Slot Name</label>
                  <input className="admin-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required placeholder="e.g. Morning Slot" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="admin-field">
                    <label className="admin-label">Start Time</label>
                    <input className="admin-input" type="time" value={form.startTime} onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))} required />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">End Time</label>
                    <input className="admin-input" type="time" value={form.endTime} onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))} required />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="admin-field">
                    <label className="admin-label">Max Orders</label>
                    <input className="admin-input" type="number" value={form.maxOrders} onChange={e => setForm(f => ({ ...f, maxOrders: Number(e.target.value) }))} min={1} />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Sort Order</label>
                    <input className="admin-input" type="number" value={form.sortOrder} onChange={e => setForm(f => ({ ...f, sortOrder: Number(e.target.value) }))} />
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

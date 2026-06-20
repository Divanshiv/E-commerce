import { useState, useEffect } from 'react';
import { Truck, Plus, Edit2, Trash2, Search, X, Check, Phone, Mail, MapPin, Bike, Star, ToggleLeft, ToggleRight } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function AdminDeliveryMen() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '',
    vehicleType: 'motorcycle', branch: 'main',
    applicationStatus: 'approved', isApproved: true,
    location: { address: '' },
  });

  useEffect(() => { fetchItems(); }, []);

  const fetchItems = async () => {
    try {
      const { data } = await api.get('/admin/delivery-men');
      setItems(data.data.deliveryMen);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', email: '', phone: '', password: '', vehicleType: 'motorcycle', branch: 'main', applicationStatus: 'approved', isApproved: true, location: { address: '' } });
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      name: item.name, email: item.email || '', phone: item.phone,
      password: '', vehicleType: item.vehicleType || 'motorcycle',
      branch: item.branch || 'main',
      applicationStatus: item.applicationStatus || 'approved',
      isApproved: item.isApproved !== false,
      location: { address: item.location?.address || '' },
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form };
      if (!payload.password) delete payload.password;
      if (editing) {
        await api.put(`/admin/delivery-men/${editing._id}`, payload);
        toast.success('Delivery man updated');
      } else {
        await api.post('/admin/delivery-men', payload);
        toast.success('Delivery man created');
      }
      setShowModal(false);
      fetchItems();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this delivery man?')) return;
    try {
      await api.delete(`/admin/delivery-men/${id}`);
      toast.success('Deleted');
      fetchItems();
    } catch (err) {
      toast.error('Error deleting');
    }
  };

  const handleToggle = async (id) => {
    try {
      await api.patch(`/admin/delivery-men/${id}/toggle`);
      fetchItems();
    } catch (err) {
      toast.error('Error toggling status');
    }
  };

  const filtered = items.filter(i =>
    i.name.toLowerCase().includes(search.toLowerCase()) ||
    i.phone.includes(search) ||
    (i.email || '').toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return <div className="admin-loading-pulse"><div className="admin-skeleton-card" style={{ height: 200 }} /></div>;
  }

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Delivery Men</h1>
          <p className="admin-page-subtitle">{items.length} delivery partners</p>
        </div>
        <button className="admin-btn-primary" onClick={openCreate}><Plus size={18} /> Add Delivery Man</button>
      </div>

      <div className="admin-card">
        <div className="admin-card-toolbar">
          <div className="admin-search-wrap">
            <Search size={18} />
            <input type="text" className="admin-search-input" placeholder="Search delivery men..." value={search} onChange={e => setSearch(e.target.value)} />
            {search && <button className="admin-search-clear" onClick={() => setSearch('')}><X size={16} /></button>}
          </div>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Contact</th>
                <th>Vehicle</th>
                <th>Branch</th>
                <th>Status</th>
                <th>Deliveries</th>
                <th>Rating</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(item => (
                <tr key={item._id}>
                  <td>
                    <div className="admin-cell-flex">
                      <div className="admin-cell-icon bg-orange-100"><Truck size={18} className="text-orange-600" /></div>
                      <div>
                        <span className="admin-cell-title">{item.name}</span>
                        <span className="admin-cell-sub">{item.email || '—'}</span>
                      </div>
                    </div>
                  </td>
                  <td><span className="text-sm">{item.phone}</span></td>
                  <td><span className="text-sm capitalize">{item.vehicleType}</span></td>
                  <td><span className="text-sm">{item.branch}</span></td>
                  <td>
                    <span className={`admin-badge ${item.isActive ? 'admin-badge-success' : 'admin-badge-muted'}`}>
                      {item.isActive ? 'Active' : 'Inactive'}
                    </span>
                    {item.applicationStatus !== 'approved' && (
                      <span className={`admin-badge ml-1 ${item.applicationStatus === 'pending' ? 'admin-badge-warning' : 'admin-badge-danger'}`}>
                        {item.applicationStatus}
                      </span>
                    )}
                  </td>
                  <td><span className="text-sm font-medium">{item.totalDeliveries || 0}</span></td>
                  <td>
                    <div className="flex items-center gap-1 text-sm">
                      <Star size={12} className="text-amber-400" />
                      {(item.ratings?.average || 0).toFixed(1)}
                    </div>
                  </td>
                  <td className="text-right">
                    <button className="admin-icon-btn" onClick={() => handleToggle(item._id)} title={item.isActive ? 'Deactivate' : 'Activate'}>
                      {item.isActive ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                    </button>
                    <button className="admin-icon-btn" onClick={() => openEdit(item)} title="Edit"><Edit2 size={16} /></button>
                    <button className="admin-icon-btn admin-icon-btn-danger" onClick={() => handleDelete(item._id)} title="Delete"><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
              {!filtered.length && (
                <tr><td colSpan={8} className="admin-empty-cell">No delivery men found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="admin-modal admin-modal-lg" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>{editing ? 'Edit Delivery Man' : 'Add Delivery Man'}</h3>
              <button className="admin-modal-close" onClick={() => setShowModal(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="admin-modal-body">
                <div className="grid grid-cols-2 gap-4">
                  <div className="admin-field">
                    <label className="admin-label">Name</label>
                    <input className="admin-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required placeholder="Full name" />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Phone</label>
                    <input className="admin-input" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} required placeholder="+91 98765 43210" />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Email</label>
                    <input className="admin-input" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="john@example.com" />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">{editing ? 'Password (leave blank to keep)' : 'Password'}</label>
                    <input className="admin-input" type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder={editing ? '••••••••' : 'Password'} />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Vehicle Type</label>
                    <select className="admin-input" value={form.vehicleType} onChange={e => setForm(f => ({ ...f, vehicleType: e.target.value }))}>
                      <option value="bicycle">Bicycle</option>
                      <option value="motorcycle">Motorcycle</option>
                      <option value="car">Car</option>
                      <option value="van">Van</option>
                      <option value="truck">Truck</option>
                    </select>
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Branch</label>
                    <input className="admin-input" value={form.branch} onChange={e => setForm(f => ({ ...f, branch: e.target.value }))} placeholder="main" />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Application Status</label>
                    <select className="admin-input" value={form.applicationStatus} onChange={e => setForm(f => ({ ...f, applicationStatus: e.target.value, isApproved: e.target.value === 'approved' }))}>
                      <option value="pending">Pending</option>
                      <option value="approved">Approved</option>
                      <option value="denied">Denied</option>
                    </select>
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Address</label>
                    <input className="admin-input" value={form.location.address} onChange={e => setForm(f => ({ ...f, location: { ...f.location, address: e.target.value } }))} placeholder="Address" />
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

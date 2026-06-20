import { useState, useEffect } from 'react';
import { UserPlus, Plus, Edit2, Trash2, Search, X, Check, ToggleLeft, ToggleRight, Shield } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function AdminEmployees() {
  const [items, setItems] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: '', roleType: 'employee' });

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [empRes, roleRes] = await Promise.all([
        api.get('/admin/employees'),
        api.get('/admin/roles'),
      ]);
      setItems(empRes.data.data?.employees || empRes.data.data || []);
      setRoles(roleRes.data.data?.roles || roleRes.data.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', email: '', phone: '', password: '', role: '', roleType: 'employee' });
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      name: item.name, email: item.email, phone: item.phone || '',
      password: '', role: item.role?._id || item.role || '',
      roleType: item.roleType || 'employee',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form };
      if (!payload.password) delete payload.password;
      if (editing) {
        await api.put(`/admin/employees/${editing._id}`, payload);
        toast.success('Employee updated');
      } else {
        await api.post('/admin/employees', payload);
        toast.success('Employee created');
      }
      setShowModal(false);
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this employee?')) return;
    try {
      await api.delete(`/admin/employees/${id}`);
      toast.success('Deleted');
      fetchData();
    } catch (err) { toast.error('Error deleting'); }
  };

  const handleToggle = async (id) => {
    try {
      await api.patch(`/admin/employees/${id}/toggle`);
      fetchData();
    } catch (err) { toast.error('Error toggling'); }
  };

  const filtered = items.filter(i =>
    i.name.toLowerCase().includes(search.toLowerCase()) ||
    i.email.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="admin-loading-pulse"><div className="admin-skeleton-card" style={{ height: 200 }} /></div>;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Employees</h1>
          <p className="admin-page-subtitle">{items.length} staff members</p>
        </div>
        <button className="admin-btn-primary" onClick={openCreate}><Plus size={18} /> Add Employee</button>
      </div>

      <div className="admin-card">
        <div className="admin-card-toolbar">
          <div className="admin-search-wrap">
            <Search size={18} />
            <input type="text" className="admin-search-input" placeholder="Search employees..." value={search} onChange={e => setSearch(e.target.value)} />
            {search && <button className="admin-search-clear" onClick={() => setSearch('')}><X size={16} /></button>}
          </div>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Type</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(item => (
                <tr key={item._id}>
                  <td>
                    <div className="admin-cell-flex">
                      <div className="admin-cell-icon bg-indigo-100"><UserPlus size={18} className="text-indigo-600" /></div>
                      <span className="admin-cell-title">{item.name}</span>
                    </div>
                  </td>
                  <td><span className="text-sm">{item.email}</span></td>
                  <td><span className="text-sm">{item.phone || '—'}</span></td>
                  <td><span className="text-sm">{item.role?.name || '—'}</span></td>
                  <td>
                    <span className={`admin-badge ${item.roleType === 'admin' ? 'admin-badge-warning' : 'admin-badge-info'}`}>
                      {item.roleType}
                    </span>
                  </td>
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
              {!filtered.length && <tr><td colSpan={7} className="admin-empty-cell">No employees found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>{editing ? 'Edit Employee' : 'Add Employee'}</h3>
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
                    <label className="admin-label">Email</label>
                    <input className="admin-input" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required placeholder="email@example.com" />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Phone</label>
                    <input className="admin-input" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+91 98765 43210" />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">{editing ? 'Password (leave blank to keep)' : 'Password'}</label>
                    <input className="admin-input" type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder={editing ? '••••••••' : 'Password'} />
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Role</label>
                    <select className="admin-input" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
                      <option value="">No role</option>
                      {roles.map(r => <option key={r._id} value={r._id}>{r.name}</option>)}
                    </select>
                  </div>
                  <div className="admin-field">
                    <label className="admin-label">Role Type</label>
                    <select className="admin-input" value={form.roleType} onChange={e => setForm(f => ({ ...f, roleType: e.target.value }))}>
                      <option value="employee">Employee</option>
                      <option value="admin">Admin</option>
                    </select>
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

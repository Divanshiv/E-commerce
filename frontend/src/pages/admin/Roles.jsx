import { useState, useEffect } from 'react';
import { Shield, Plus, Edit2, Trash2, Search, X, Check, ToggleLeft, ToggleRight, Info } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

const ALL_PERMISSIONS = [
  { key: 'product_management', label: 'Product Management' },
  { key: 'order_management', label: 'Order Management' },
  { key: 'user_management', label: 'User Management' },
  { key: 'promotion_management', label: 'Promotion Management' },
  { key: 'report_management', label: 'Report Management' },
  { key: 'system_management', label: 'System Management' },
  { key: 'support_management', label: 'Support Management' },
  { key: 'pos_management', label: 'POS Management' },
];

export default function AdminRoles() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: '', description: '',
    permissions: Object.fromEntries(ALL_PERMISSIONS.map(p => [p.key, false])),
  });

  useEffect(() => { fetchItems(); }, []);

  const fetchItems = async () => {
    try {
      const { data } = await api.get('/admin/roles');
      setItems(data.data?.roles || data.data || []);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: '', description: '',
      permissions: Object.fromEntries(ALL_PERMISSIONS.map(p => [p.key, false])),
    });
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    const perms = {};
    ALL_PERMISSIONS.forEach(p => { perms[p.key] = item.permissions?.get?.(p.key) ?? item.permissions?.[p.key] ?? false; });
    setForm({ name: item.name, description: item.description || '', permissions: perms });
    setShowModal(true);
  };

  const togglePerm = (key) => {
    setForm(f => ({ ...f, permissions: { ...f.permissions, [key]: !f.permissions[key] } }));
  };

  const setAllPerms = (val) => {
    const perms = {};
    ALL_PERMISSIONS.forEach(p => { perms[p.key] = val; });
    setForm(f => ({ ...f, permissions: perms }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { name: form.name, description: form.description, permissions: form.permissions };
      if (editing) {
        await api.put(`/admin/roles/${editing._id}`, payload);
        toast.success('Role updated');
      } else {
        await api.post('/admin/roles', payload);
        toast.success('Role created');
      }
      setShowModal(false);
      fetchItems();
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this role?')) return;
    try {
      await api.delete(`/admin/roles/${id}`);
      toast.success('Deleted');
      fetchItems();
    } catch (err) { toast.error('Error deleting'); }
  };

  const handleToggle = async (id) => {
    try {
      await api.patch(`/admin/roles/${id}/toggle`);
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
          <h1 className="admin-page-title">Custom Roles</h1>
          <p className="admin-page-subtitle">{items.length} roles defined</p>
        </div>
        <button className="admin-btn-primary" onClick={openCreate}><Plus size={18} /> Add Role</button>
      </div>

      <div className="admin-card">
        <div className="admin-card-toolbar">
          <div className="admin-search-wrap">
            <Search size={18} />
            <input type="text" className="admin-search-input" placeholder="Search roles..." value={search} onChange={e => setSearch(e.target.value)} />
            {search && <button className="admin-search-clear" onClick={() => setSearch('')}><X size={16} /></button>}
          </div>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Role</th>
                <th>Description</th>
                <th>Permissions</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(item => {
                const permEntries = item.permissions?.toObject ? Object.entries(item.permissions.toObject()) : (item.permissions ? Object.entries(item.permissions) : []);
                const activePerms = permEntries.filter(([, v]) => v).length;
                return (
                  <tr key={item._id}>
                    <td>
                      <div className="admin-cell-flex">
                        <div className="admin-cell-icon bg-purple-100"><Shield size={18} className="text-purple-600" /></div>
                        <span className="admin-cell-title">{item.name}</span>
                      </div>
                    </td>
                    <td><span className="admin-cell-muted">{item.description || '—'}</span></td>
                    <td>
                      <span className="text-sm font-medium">{activePerms}/{ALL_PERMISSIONS.length} permissions</span>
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
                );
              })}
              {!filtered.length && <tr><td colSpan={5} className="admin-empty-cell">No roles found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="admin-modal admin-modal-lg" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>{editing ? 'Edit Role' : 'Add Role'}</h3>
              <button className="admin-modal-close" onClick={() => setShowModal(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="admin-modal-body">
                <div className="admin-field">
                  <label className="admin-label">Role Name</label>
                  <input className="admin-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required placeholder="e.g. Inventory Manager" />
                </div>
                <div className="admin-field">
                  <label className="admin-label">Description</label>
                  <textarea className="admin-input admin-textarea" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2} placeholder="Role description" />
                </div>
                <div className="admin-field">
                  <div className="flex items-center justify-between mb-3">
                    <label className="admin-label mb-0">Permissions</label>
                    <div className="flex gap-2">
                      <button type="button" className="text-xs text-blue-600 hover:underline" onClick={() => setAllPerms(true)}>Grant All</button>
                      <span className="text-xs text-gray-300">|</span>
                      <button type="button" className="text-xs text-gray-500 hover:underline" onClick={() => setAllPerms(false)}>Revoke All</button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 p-3 bg-gray-50 rounded-lg">
                    {ALL_PERMISSIONS.map(p => (
                      <label key={p.key} className="flex items-center gap-2 cursor-pointer text-sm py-1 px-2 rounded hover:bg-white transition">
                        <input type="checkbox" checked={form.permissions[p.key]} onChange={() => togglePerm(p.key)} className="rounded border-gray-300 text-red-600 focus:ring-red-500" />
                        <span>{p.label}</span>
                      </label>
                    ))}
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

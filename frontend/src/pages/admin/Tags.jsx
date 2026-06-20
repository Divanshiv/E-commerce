import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, X, Hash } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function AdminTags() {
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', isActive: true });

  useEffect(() => { fetchTags(); }, []);

  const fetchTags = async () => {
    try {
      const params = search ? `?search=${search}` : '';
      const { data } = await api.get(`/admin/tags${params}`);
      setTags(data.data.tags);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', isActive: true });
    setShowModal(true);
  };

  const openEdit = (tag) => {
    setEditing(tag);
    setForm({ name: tag.name, isActive: tag.isActive });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/admin/tags/${editing._id}`, form);
        toast.success('Tag updated');
      } else {
        await api.post('/admin/tags', form);
        toast.success('Tag created');
      }
      setShowModal(false);
      fetchTags();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this tag?')) return;
    try {
      await api.delete(`/admin/tags/${id}`);
      toast.success('Tag deleted');
      fetchTags();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  const toggleStatus = async (id) => {
    try {
      await api.patch(`/admin/tags/${id}/toggle`);
      fetchTags();
    } catch (err) {
      toast.error('Failed to toggle');
    }
  };

  const filtered = tags.filter(t => t.name.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <div className="admin-loading-pulse"><div className="admin-skeleton-card" style={{ height: 300 }} /></div>;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Tags</h1>
          <p className="admin-page-subtitle">{tags.length} tags</p>
        </div>
        <button onClick={openCreate} className="admin-btn-primary"><Plus size={18} /> Add Tag</button>
      </div>

      <div className="admin-card">
        <div className="admin-card-toolbar">
          <div className="admin-search-wrap">
            <Search size={18} />
            <input placeholder="Search tags..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Name</th><th>Slug</th><th>Status</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {filtered.map(t => (
                <tr key={t._id}>
                  <td><span className="admin-badge-admin"><Hash size={12} /> {t.name}</span></td>
                  <td><code>{t.slug}</code></td>
                  <td>
                    <button onClick={() => toggleStatus(t._id)} className={`admin-badge-${t.isActive ? 'active' : 'inactive'}`}>
                      {t.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="text-right">
                    <button onClick={() => openEdit(t)} className="admin-btn-icon"><Edit2 size={16} /></button>
                    <button onClick={() => handleDelete(t._id)} className="admin-btn-icon"><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
              {!filtered.length && <tr><td colSpan={4} className="admin-empty-state">No tags found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>{editing ? 'Edit Tag' : 'Add Tag'}</h2>
              <button onClick={() => setShowModal(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="admin-modal-body">
                <div className="admin-field">
                  <label>Name</label>
                  <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" onClick={() => setShowModal(false)} className="admin-btn-secondary">Cancel</button>
                <button type="submit" className="admin-btn-primary">{editing ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

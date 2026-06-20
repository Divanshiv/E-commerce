import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, X, Shapes } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function AdminAttributes() {
  const [attributes, setAttributes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', values: [{ name: '', hex: '' }], sortOrder: 0, isActive: true });

  useEffect(() => { fetchAttributes(); }, []);

  const fetchAttributes = async () => {
    try {
      const params = search ? `?search=${search}` : '';
      const { data } = await api.get(`/admin/attributes${params}`);
      setAttributes(data.data.attributes);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', values: [{ name: '', hex: '' }], sortOrder: 0, isActive: true });
    setShowModal(true);
  };

  const openEdit = (attr) => {
    setEditing(attr);
    setForm({
      name: attr.name,
      values: attr.values.length ? attr.values : [{ name: '', hex: '' }],
      sortOrder: attr.sortOrder || 0,
      isActive: attr.isActive,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, values: form.values.filter(v => v.name.trim()) };
      if (editing) {
        await api.put(`/admin/attributes/${editing._id}`, payload);
        toast.success('Attribute updated');
      } else {
        await api.post('/admin/attributes', payload);
        toast.success('Attribute created');
      }
      setShowModal(false);
      fetchAttributes();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this attribute?')) return;
    try {
      await api.delete(`/admin/attributes/${id}`);
      toast.success('Attribute deleted');
      fetchAttributes();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  const toggleStatus = async (id) => {
    try {
      await api.patch(`/admin/attributes/${id}/toggle`);
      fetchAttributes();
    } catch (err) {
      toast.error('Failed to toggle');
    }
  };

  const addValue = () => setForm(f => ({ ...f, values: [...f.values, { name: '', hex: '' }] }));
  const removeValue = (i) => setForm(f => ({ ...f, values: f.values.filter((_, idx) => idx !== i) }));
  const updateValue = (i, field, val) => {
    const vals = [...form.values];
    vals[i] = { ...vals[i], [field]: val };
    setForm(f => ({ ...f, values: vals }));
  };

  const filtered = attributes.filter(a => a.name.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <div className="admin-loading-pulse"><div className="admin-skeleton-card" style={{ height: 300 }} /></div>;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Attributes</h1>
          <p className="admin-page-subtitle">{attributes.length} attributes</p>
        </div>
        <button onClick={openCreate} className="admin-btn-primary"><Plus size={18} /> Add Attribute</button>
      </div>

      <div className="admin-card">
        <div className="admin-card-toolbar">
          <div className="admin-search-wrap">
            <Search size={18} />
            <input placeholder="Search attributes..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Name</th><th>Values</th><th>Sort</th><th>Status</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {filtered.map(a => (
                <tr key={a._id}>
                  <td><strong>{a.name}</strong></td>
                  <td>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {a.values.map((v, i) => (
                        <span key={i} className="admin-badge-admin" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          {v.hex && <span style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: v.hex, display: 'inline-block', border: '1px solid #ddd' }} />}
                          {v.name}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td>{a.sortOrder}</td>
                  <td>
                    <button onClick={() => toggleStatus(a._id)} className={`admin-badge-${a.isActive ? 'active' : 'inactive'}`}>
                      {a.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="text-right">
                    <button onClick={() => openEdit(a)} className="admin-btn-icon"><Edit2 size={16} /></button>
                    <button onClick={() => handleDelete(a._id)} className="admin-btn-icon"><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
              {!filtered.length && <tr><td colSpan={5} className="admin-empty-state">No attributes found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>{editing ? 'Edit Attribute' : 'Add Attribute'}</h2>
              <button onClick={() => setShowModal(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="admin-modal-body">
                <div className="admin-field">
                  <label>Name</label>
                  <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
                </div>
                <div className="admin-field">
                  <label>Sort Order</label>
                  <input type="number" value={form.sortOrder} onChange={e => setForm(f => ({ ...f, sortOrder: parseInt(e.target.value) || 0 }))} />
                </div>
                <div className="admin-field">
                  <label>Values</label>
                  {form.values.map((v, i) => (
                    <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center' }}>
                      <input placeholder="Value name" value={v.name} onChange={e => updateValue(i, 'name', e.target.value)} style={{ flex: 1 }} />
                      <input placeholder="Hex color" value={v.hex} onChange={e => updateValue(i, 'hex', e.target.value)} style={{ width: 100 }} />
                      {v.hex && <span style={{ width: 24, height: 24, borderRadius: 4, backgroundColor: v.hex, border: '1px solid #ddd', flexShrink: 0 }} />}
                      {form.values.length > 1 && <button type="button" onClick={() => removeValue(i)} className="admin-btn-icon"><X size={14} /></button>}
                    </div>
                  ))}
                  <button type="button" onClick={addValue} className="admin-btn-secondary" style={{ fontSize: 13 }}>+ Add Value</button>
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

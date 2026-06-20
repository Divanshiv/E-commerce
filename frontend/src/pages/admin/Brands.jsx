import { useState, useEffect } from 'react';
import { Store, Plus, Edit2, Trash2, Search, X, Check } from 'lucide-react';
import api from '../../lib/api';

export default function AdminBrands() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', logo: '' });

  useEffect(() => { fetchBrands(); }, []);

  const fetchBrands = async () => {
    try {
      const { data } = await api.get('/admin/brands');
      setBrands(data.data.brands);
    } catch (err) {
      console.error('Error fetching brands:', err);
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', description: '', logo: '' });
    setShowModal(true);
  };

  const openEdit = (brand) => {
    setEditing(brand);
    setForm({ name: brand.name, description: brand.description || '', logo: brand.logo || '' });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/admin/brands/${editing._id}`, form);
      } else {
        await api.post('/admin/brands', form);
      }
      setShowModal(false);
      fetchBrands();
    } catch (err) {
      console.error('Error saving brand:', err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this brand?')) return;
    try {
      await api.delete(`/admin/brands/${id}`);
      fetchBrands();
    } catch (err) {
      console.error('Error deleting brand:', err);
    }
  };

  const filtered = brands.filter(b =>
    b.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="admin-loading-pulse">
        <div className="admin-skeleton-card" style={{ height: 200 }} />
      </div>
    );
  }

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Brands</h1>
          <p className="admin-page-subtitle">{brands.length} brands registered</p>
        </div>
        <button className="admin-btn-primary" onClick={openCreate}>
          <Plus size={18} /> Add Brand
        </button>
      </div>

      <div className="admin-card">
        <div className="admin-card-toolbar">
          <div className="admin-search-wrap">
            <Search size={18} />
            <input
              type="text"
              className="admin-search-input"
              placeholder="Search brands..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button className="admin-search-clear" onClick={() => setSearch('')}>
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Description</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(brand => (
                <tr key={brand._id}>
                  <td>
                    <div className="admin-cell-flex">
                      <div className="admin-cell-icon bg-purple-light">
                        <Store size={18} className="icon-purple" />
                      </div>
                      <div>
                        <span className="admin-cell-title">{brand.name}</span>
                      </div>
                    </div>
                  </td>
                  <td className="admin-cell-muted">{brand.description || '—'}</td>
                  <td>
                    <span className={`admin-badge ${brand.isActive !== false ? 'admin-badge-success' : 'admin-badge-muted'}`}>
                      {brand.isActive !== false ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="text-right">
                    <button className="admin-icon-btn" onClick={() => openEdit(brand)} title="Edit">
                      <Edit2 size={16} />
                    </button>
                    <button className="admin-icon-btn admin-icon-btn-danger" onClick={() => handleDelete(brand._id)} title="Delete">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {!filtered.length && (
                <tr>
                  <td colSpan={4} className="admin-empty-cell">No brands found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>{editing ? 'Edit Brand' : 'Add Brand'}</h3>
              <button className="admin-modal-close" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="admin-modal-body">
                <div className="admin-field">
                  <label className="admin-label">Brand Name</label>
                  <input
                    className="admin-input"
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    required
                    placeholder="e.g. Urban Style"
                  />
                </div>
                <div className="admin-field">
                  <label className="admin-label">Description (optional)</label>
                  <textarea
                    className="admin-input admin-textarea"
                    value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    placeholder="Short description"
                    rows={3}
                  />
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="admin-btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="admin-btn-primary">
                  <Check size={16} /> {editing ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

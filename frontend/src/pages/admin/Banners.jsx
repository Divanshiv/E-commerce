import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, X, Megaphone } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

const POSITIONS = ['hero', 'featured', 'promotional', 'sidebar'];

export default function AdminBanners() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    title: '', subtitle: '', image: { url: '' }, link: '',
    position: 'hero', sortOrder: 0, isActive: true,
    startDate: '', endDate: '', bgColor: '', textColor: '',
  });

  useEffect(() => { fetchBanners(); }, []);

  const fetchBanners = async () => {
    try {
      const { data } = await api.get('/admin/banners');
      setBanners(data.data.banners);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ title: '', subtitle: '', image: { url: '' }, link: '', position: 'hero', sortOrder: 0, isActive: true, startDate: '', endDate: '', bgColor: '', textColor: '' });
    setShowModal(true);
  };

  const openEdit = (b) => {
    setEditing(b);
    setForm({
      title: b.title, subtitle: b.subtitle || '', image: b.image || { url: '' },
      link: b.link || '', position: b.position, sortOrder: b.sortOrder || 0,
      isActive: b.isActive,
      startDate: b.startDate ? b.startDate.split('T')[0] : '',
      endDate: b.endDate ? b.endDate.split('T')[0] : '',
      bgColor: b.bgColor || '', textColor: b.textColor || '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        startDate: form.startDate || undefined,
        endDate: form.endDate || undefined,
      };
      if (editing) {
        await api.put(`/admin/banners/${editing._id}`, payload);
        toast.success('Banner updated');
      } else {
        await api.post('/admin/banners', payload);
        toast.success('Banner created');
      }
      setShowModal(false);
      fetchBanners();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this banner?')) return;
    try {
      await api.delete(`/admin/banners/${id}`);
      toast.success('Banner deleted');
      fetchBanners();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  const toggleStatus = async (id) => {
    try {
      await api.patch(`/admin/banners/${id}/toggle`);
      fetchBanners();
    } catch (err) {
      toast.error('Failed to toggle');
    }
  };

  const filtered = banners.filter(b => b.title.toLowerCase().includes(search.toLowerCase()));

  const posColors = { hero: '#8b5cf6', featured: '#3b82f6', promotional: '#f59e0b', sidebar: '#10b981' };

  if (loading) return <div className="admin-loading-pulse"><div className="admin-skeleton-card" style={{ height: 300 }} /></div>;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Banners</h1>
          <p className="admin-page-subtitle">{banners.length} banners</p>
        </div>
        <button onClick={openCreate} className="admin-btn-primary"><Plus size={18} /> Add Banner</button>
      </div>

      <div className="admin-card">
        <div className="admin-card-toolbar">
          <div className="admin-search-wrap">
            <Search size={18} />
            <input placeholder="Search banners..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Title</th><th>Position</th><th>Image</th><th>Link</th><th>Status</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {filtered.map(b => (
                <tr key={b._id}>
                  <td><strong>{b.title}</strong>{b.subtitle && <br />}<small>{b.subtitle}</small></td>
                  <td><span style={{ backgroundColor: posColors[b.position] + '20', color: posColors[b.position], padding: '2px 8px', borderRadius: 4, fontSize: 12, fontWeight: 600, textTransform: 'capitalize' }}>{b.position}</span></td>
                  <td>{b.image?.url ? <img src={b.image.url} alt="" style={{ width: 60, height: 36, objectFit: 'cover', borderRadius: 4 }} /> : '—'}</td>
                  <td><small>{b.link || '—'}</small></td>
                  <td><button onClick={() => toggleStatus(b._id)} className={`admin-badge-${b.isActive ? 'active' : 'inactive'}`}>{b.isActive ? 'Active' : 'Inactive'}</button></td>
                  <td className="text-right">
                    <button onClick={() => openEdit(b)} className="admin-btn-icon"><Edit2 size={16} /></button>
                    <button onClick={() => handleDelete(b._id)} className="admin-btn-icon"><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
              {!filtered.length && <tr><td colSpan={6} className="admin-empty-state">No banners found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="admin-modal admin-modal-lg" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>{editing ? 'Edit Banner' : 'Add Banner'}</h2>
              <button onClick={() => setShowModal(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="admin-modal-body">
                <div className="admin-field"><label>Title</label><input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required /></div>
                <div className="admin-field"><label>Subtitle</label><input value={form.subtitle} onChange={e => setForm(f => ({ ...f, subtitle: e.target.value }))} /></div>
                <div className="admin-field"><label>Image URL</label><input value={form.image.url} onChange={e => setForm(f => ({ ...f, image: { url: e.target.value } }))} required /></div>
                <div className="admin-field"><label>Link URL</label><input value={form.link} onChange={e => setForm(f => ({ ...f, link: e.target.value }))} placeholder="https://..." /></div>
                <div className="admin-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div className="admin-field"><label>Position</label><select value={form.position} onChange={e => setForm(f => ({ ...f, position: e.target.value }))}>{POSITIONS.map(p => <option key={p} value={p}>{p}</option>)}</select></div>
                  <div className="admin-field"><label>Sort Order</label><input type="number" value={form.sortOrder} onChange={e => setForm(f => ({ ...f, sortOrder: parseInt(e.target.value) || 0 }))} /></div>
                </div>
                <div className="admin-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div className="admin-field"><label>Start Date</label><input type="date" value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} /></div>
                  <div className="admin-field"><label>End Date</label><input type="date" value={form.endDate} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} /></div>
                </div>
                <div className="admin-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div className="admin-field"><label>Background Color</label><input type="color" value={form.bgColor} onChange={e => setForm(f => ({ ...f, bgColor: e.target.value }))} /></div>
                  <div className="admin-field"><label>Text Color</label><input type="color" value={form.textColor} onChange={e => setForm(f => ({ ...f, textColor: e.target.value }))} /></div>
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

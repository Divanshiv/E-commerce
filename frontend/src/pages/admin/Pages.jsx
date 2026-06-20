import { useState, useEffect } from 'react';
import { FileText, Edit2, X, Check, Eye, EyeOff, ToggleLeft, ToggleRight } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

const PAGE_LABELS = {
  terms_and_conditions: 'Terms & Conditions',
  privacy_policy: 'Privacy Policy',
  about_us: 'About Us',
  faq: 'FAQ',
  cancellation_policy: 'Cancellation Policy',
  refund_policy: 'Refund Policy',
  return_policy: 'Return Policy',
};

export default function AdminPages() {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: '', content: '' });

  useEffect(() => { fetchPages(); }, []);

  const fetchPages = async () => {
    try {
      const { data } = await api.get('/admin/pages');
      setPages(data.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const openEdit = (page) => {
    setEditing(page);
    setForm({ title: page.title || '', content: page.content || '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/admin/pages/${editing.page}`, form);
      toast.success('Page content updated');
      setEditing(null);
      fetchPages();
    } catch (err) { toast.error('Error saving'); }
  };

  const handleToggle = async (pageSlug) => {
    try {
      await api.patch(`/admin/pages/${pageSlug}/toggle`);
      fetchPages();
    } catch (err) { toast.error('Error toggling'); }
  };

  if (loading) return <div className="admin-loading-pulse"><div className="admin-skeleton-card" style={{ height: 200 }} /></div>;

  return (
    <div className="max-w-4xl space-y-6">
      <h1 className="admin-page-title">Page Content</h1>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Page</th>
                <th>Title</th>
                <th>Content Preview</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pages.map(page => (
                <tr key={page.page}>
                  <td>
                    <div className="admin-cell-flex">
                      <div className="admin-cell-icon bg-violet-100"><FileText size={18} className="text-violet-600" /></div>
                      <span className="admin-cell-title">{PAGE_LABELS[page.page] || page.page}</span>
                    </div>
                  </td>
                  <td><span className="text-sm font-medium">{page.title || '—'}</span></td>
                  <td>
                    <span className="text-sm text-gray-500 truncate block max-w-[250px]">
                      {page.content ? page.content.substring(0, 80) + '...' : '—'}
                    </span>
                  </td>
                  <td>
                    <span className={`admin-badge ${page.isActive !== false ? 'admin-badge-success' : 'admin-badge-muted'}`}>
                      {page.isActive !== false ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="text-right">
                    <button className="admin-icon-btn" onClick={() => handleToggle(page.page)} title="Toggle">{page.isActive !== false ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}</button>
                    <button className="admin-icon-btn" onClick={() => openEdit(page)} title="Edit"><Edit2 size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="admin-modal-overlay" onClick={() => setEditing(null)}>
          <div className="admin-modal admin-modal-lg" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>Edit: {PAGE_LABELS[editing.page] || editing.page}</h3>
              <button className="admin-modal-close" onClick={() => setEditing(null)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="admin-modal-body">
                <div className="admin-field">
                  <label className="admin-label">Page Title</label>
                  <input className="admin-input" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Page title" />
                </div>
                <div className="admin-field">
                  <label className="admin-label">Content</label>
                  <textarea className="admin-input admin-textarea" value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} rows={15} placeholder="Write your page content here..." style={{ fontFamily: 'monospace', fontSize: 13 }} />
                  <p className="text-xs text-gray-400 mt-1">HTML content is supported</p>
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="admin-btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
                <button type="submit" className="admin-btn-primary"><Check size={16} /> Save Content</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

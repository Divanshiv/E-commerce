import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, X, Zap, Package } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function AdminFlashDeals() {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [showProductModal, setShowProductModal] = useState(false);
  const [selectedDealId, setSelectedDealId] = useState(null);
  const [availableProducts, setAvailableProducts] = useState([]);
  const [dealProductForm, setDealProductForm] = useState({ product: '', dealPrice: '' });
  const [form, setForm] = useState({
    title: '', banner: { url: '' }, startDate: '', endDate: '',
    discountType: 'percentage', discountValue: '', isActive: true, isFeatured: false,
  });

  useEffect(() => { fetchDeals(); }, []);

  const fetchDeals = async () => {
    try {
      const { data } = await api.get('/admin/flash-deals');
      setDeals(data.data.deals);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ title: '', banner: { url: '' }, startDate: '', endDate: '', discountType: 'percentage', discountValue: '', isActive: true, isFeatured: false });
    setShowModal(true);
  };

  const openEdit = (d) => {
    setEditing(d);
    setForm({
      title: d.title, banner: d.banner || { url: '' },
      startDate: d.startDate ? d.startDate.split('T')[0] : '',
      endDate: d.endDate ? d.endDate.split('T')[0] : '',
      discountType: d.discountType, discountValue: d.discountValue,
      isActive: d.isActive, isFeatured: d.isFeatured,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, startDate: new Date(form.startDate), endDate: new Date(form.endDate) };
      if (editing) {
        await api.put(`/admin/flash-deals/${editing._id}`, payload);
        toast.success('Flash deal updated');
      } else {
        await api.post('/admin/flash-deals', payload);
        toast.success('Flash deal created');
      }
      setShowModal(false);
      fetchDeals();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this flash deal?')) return;
    try {
      await api.delete(`/admin/flash-deals/${id}`);
      toast.success('Flash deal deleted');
      fetchDeals();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  const toggleStatus = async (id) => {
    try {
      await api.patch(`/admin/flash-deals/${id}/toggle`);
      fetchDeals();
    } catch (err) {
      toast.error('Failed to toggle');
    }
  };

  const openProductModal = async (dealId) => {
    setSelectedDealId(dealId);
    try {
      const { data } = await api.get(`/admin/flash-deals/${dealId}/available-products`);
      setAvailableProducts(data.data);
    } catch (err) {
      setAvailableProducts([]);
    }
    setDealProductForm({ product: '', dealPrice: '' });
    setShowProductModal(true);
  };

  const addProduct = async () => {
    if (!dealProductForm.product || !dealProductForm.dealPrice) return toast.error('Select product and set price');
    try {
      await api.post(`/admin/flash-deals/${selectedDealId}/products`, dealProductForm);
      toast.success('Product added');
      setShowProductModal(false);
      fetchDeals();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add product');
    }
  };

  const removeProduct = async (dealId, productId) => {
    if (!window.confirm('Remove this product from deal?')) return;
    try {
      await api.delete(`/admin/flash-deals/${dealId}/products/${productId}`);
      toast.success('Product removed');
      fetchDeals();
    } catch (err) {
      toast.error('Failed to remove product');
    }
  };

  const isExpired = (endDate) => new Date(endDate) < new Date();
  const isUpcoming = (startDate) => new Date(startDate) > new Date();

  if (loading) return <div className="admin-loading-pulse"><div className="admin-skeleton-card" style={{ height: 300 }} /></div>;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Flash Deals</h1>
          <p className="admin-page-subtitle">{deals.length} deals</p>
        </div>
        <button onClick={openCreate} className="admin-btn-primary"><Plus size={18} /> Add Flash Deal</button>
      </div>

      <div className="admin-card">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Title</th><th>Discount</th><th>Period</th><th>Products</th><th>Status</th><th className="text-right">Actions</th></tr></thead>
            <tbody>
              {deals.map(d => (
                <tr key={d._id}>
                  <td><strong>{d.title}</strong></td>
                  <td><span className="admin-badge-active">{d.discountType === 'percentage' ? `${d.discountValue}% OFF` : `₹${d.discountValue} OFF`}</span></td>
                  <td>
                    <small>{d.startDate ? new Date(d.startDate).toLocaleDateString() : '—'}</small>
                    <br />
                    <small>{d.endDate ? new Date(d.endDate).toLocaleDateString() : '—'}</small>
                  </td>
                  <td>
                    {d.products?.length || 0} products
                    <button onClick={() => openProductModal(d._id)} className="admin-btn-icon" title="Manage Products"><Package size={14} /></button>
                  </td>
                  <td>
                    {isExpired(d.endDate) ? <span className="admin-badge-inactive">Expired</span> :
                     isUpcoming(d.startDate) ? <span className="admin-badge-admin">Upcoming</span> :
                     <button onClick={() => toggleStatus(d._id)} className={`admin-badge-${d.isActive ? 'active' : 'inactive'}`}>{d.isActive ? 'Active' : 'Inactive'}</button>}
                  </td>
                  <td className="text-right">
                    <button onClick={() => openEdit(d)} className="admin-btn-icon"><Edit2 size={16} /></button>
                    <button onClick={() => handleDelete(d._id)} className="admin-btn-icon"><Trash2 size={16} /></button>
                  </td>
                </tr>
              ))}
              {!deals.length && <tr><td colSpan={6} className="admin-empty-state">No flash deals found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>{editing ? 'Edit Flash Deal' : 'Add Flash Deal'}</h2>
              <button onClick={() => setShowModal(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="admin-modal-body">
                <div className="admin-field"><label>Title</label><input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required /></div>
                <div className="admin-field"><label>Banner URL</label><input value={form.banner.url} onChange={e => setForm(f => ({ ...f, banner: { url: e.target.value } }))} /></div>
                <div className="admin-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div className="admin-field"><label>Start Date</label><input type="date" value={form.startDate} onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))} required /></div>
                  <div className="admin-field"><label>End Date</label><input type="date" value={form.endDate} onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))} required /></div>
                </div>
                <div className="admin-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div className="admin-field"><label>Discount Type</label><select value={form.discountType} onChange={e => setForm(f => ({ ...f, discountType: e.target.value }))}><option value="percentage">Percentage</option><option value="fixed">Fixed (₹)</option></select></div>
                  <div className="admin-field"><label>Discount Value</label><input type="number" value={form.discountValue} onChange={e => setForm(f => ({ ...f, discountValue: parseFloat(e.target.value) || 0 }))} required /></div>
                </div>
                <div className="admin-field"><label><input type="checkbox" checked={form.isFeatured} onChange={e => setForm(f => ({ ...f, isFeatured: e.target.checked }))} /> Featured Deal</label></div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" onClick={() => setShowModal(false)} className="admin-btn-secondary">Cancel</button>
                <button type="submit" className="admin-btn-primary">{editing ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showProductModal && (
        <div className="admin-modal-overlay" onClick={() => setShowProductModal(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>Add Product to Deal</h2>
              <button onClick={() => setShowProductModal(false)}><X size={20} /></button>
            </div>
            <div className="admin-modal-body">
              <div className="admin-field">
                <label>Product</label>
                <select value={dealProductForm.product} onChange={e => setDealProductForm(f => ({ ...f, product: e.target.value }))}>
                  <option value="">Select product</option>
                  {availableProducts.map(p => (
                    <option key={p._id} value={p._id}>{p.name} — ₹{p.salePrice || p.price}</option>
                  ))}
                </select>
              </div>
              <div className="admin-field">
                <label>Deal Price</label>
                <input type="number" value={dealProductForm.dealPrice} onChange={e => setDealProductForm(f => ({ ...f, dealPrice: parseFloat(e.target.value) || 0 }))} />
              </div>
            </div>
            <div className="admin-modal-footer">
              <button onClick={() => setShowProductModal(false)} className="admin-btn-secondary">Cancel</button>
              <button onClick={addProduct} className="admin-btn-primary">Add to Deal</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

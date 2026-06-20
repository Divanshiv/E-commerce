import { useState, useEffect } from 'react';
import { BarChart3, ShoppingBag, DollarSign, Clock, CheckCircle, XCircle, RotateCcw, Truck, Calendar } from 'lucide-react';
import api from '../../lib/api';

const STATUS_LABELS = { pending: 'Pending', confirmed: 'Confirmed', processing: 'Processing', out_for_delivery: 'Out for Delivery', delivered: 'Delivered', cancelled: 'Cancelled', returned: 'Returned', failed: 'Failed' };

export default function AdminOrderReport() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ orders: [], statusBreakdown: [], summary: { total: 0, totalOrders: 0 } });
  const [filters, setFilters] = useState({ startDate: '', endDate: '', status: 'all' });

  useEffect(() => { fetchReport(); }, []);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      if (filters.status !== 'all') params.status = filters.status;
      const { data: res } = await api.get('/admin/reports/orders', { params });
      setData(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const formatCurrency = (val) => `₹${(val || 0).toLocaleString('en-IN')}`;

  const statusIcons = { delivered: CheckCircle, cancelled: XCircle, returned: RotateCcw, processing: Truck, pending: Clock };

  return (
    <div className="space-y-6">
      <div className="admin-page-header">
        <div><h1 className="admin-page-title">Order Report</h1><p className="admin-page-subtitle">Detailed order analytics</p></div>
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex flex-wrap items-end gap-3">
        <div className="admin-field mb-0"><label className="admin-label text-xs">Start Date</label><input type="date" className="admin-input text-sm" value={filters.startDate} onChange={e => setFilters(f => ({ ...f, startDate: e.target.value }))} /></div>
        <div className="admin-field mb-0"><label className="admin-label text-xs">End Date</label><input type="date" className="admin-input text-sm" value={filters.endDate} onChange={e => setFilters(f => ({ ...f, endDate: e.target.value }))} /></div>
        <div className="admin-field mb-0"><label className="admin-label text-xs">Status</label><select className="admin-input text-sm" value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}>
          <option value="all">All Statuses</option>
          {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select></div>
        <button onClick={fetchReport} className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700 transition">Apply</button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center"><ShoppingBag size={22} className="text-blue-600" /></div>
            <div><p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Total Orders</p><p className="text-2xl font-black text-gray-900 mt-0.5">{(data.summary.totalOrders || 0).toLocaleString('en-IN')}</p></div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center"><DollarSign size={22} className="text-green-600" /></div>
            <div><p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Total Value</p><p className="text-2xl font-black text-gray-900 mt-0.5">{formatCurrency(data.summary.total)}</p></div>
          </div>
        </div>
        {data.statusBreakdown.map(s => {
          const Icon = statusIcons[s._id] || BarChart3;
          const colors = { delivered: 'text-green-600 bg-green-100', cancelled: 'text-red-600 bg-red-100', returned: 'text-orange-600 bg-orange-100', processing: 'text-blue-600 bg-blue-100', pending: 'text-amber-600 bg-amber-100' };
          const c = colors[s._id] || 'text-gray-600 bg-gray-100';
          return (
            <div key={s._id} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 ${c.split(' ')[1]} rounded-xl flex items-center justify-center`}><Icon size={22} className={c.split(' ')[0]} /></div>
                <div><p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{STATUS_LABELS[s._id] || s._id}</p><p className="text-2xl font-black text-gray-900 mt-0.5">{s.count}</p></div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center gap-2"><BarChart3 size={16} className="text-gray-400" /> <span className="font-semibold text-slate-800 text-sm">Order List</span></div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>Order #</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th></tr>
            </thead>
            <tbody>
              {data.orders.map(order => (
                <tr key={order._id}>
                  <td><span className="text-sm font-mono font-medium">#{order.orderNumber || order._id.slice(-6).toUpperCase()}</span></td>
                  <td><span className="text-sm">{order.user?.name || '—'}</span></td>
                  <td><span className="text-sm font-semibold">{formatCurrency(order.total)}</span></td>
                  <td><span className={`admin-badge ${order.status === 'delivered' ? 'admin-badge-success' : order.status === 'cancelled' ? 'admin-badge-danger' : order.status === 'processing' ? 'admin-badge-info' : 'admin-badge-warning'}`}>{STATUS_LABELS[order.status] || order.status}</span></td>
                  <td><span className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleDateString('en-IN')}</span></td>
                </tr>
              ))}
              {!data.orders.length && <tr><td colSpan={5} className="admin-empty-cell">No orders found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

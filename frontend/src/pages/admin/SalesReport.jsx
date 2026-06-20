import { useState, useEffect } from 'react';
import { TrendingUp, DollarSign, ShoppingBag, IndianRupee, BarChart3, Calendar } from 'lucide-react';
import api from '../../lib/api';

export default function AdminSalesReport() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ sales: [], summary: { totalSales: 0, totalRevenue: 0, totalDiscount: 0, totalShipping: 0 } });
  const [filters, setFilters] = useState({ startDate: '', endDate: '', groupBy: 'day' });

  useEffect(() => { fetchReport(); }, []);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      params.groupBy = filters.groupBy;
      const { data: res } = await api.get('/admin/reports/sales', { params });
      setData(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const formatCurrency = (val) => `₹${(val || 0).toLocaleString('en-IN')}`;

  const statCards = [
    { label: 'Total Sales', value: data.summary.totalSales, icon: ShoppingBag, color: 'text-blue-600', bg: 'bg-blue-100', suffix: 'orders' },
    { label: 'Total Revenue', value: formatCurrency(data.summary.totalRevenue), icon: DollarSign, color: 'text-green-600', bg: 'bg-green-100', isFormatted: true },
    { label: 'Total Discount', value: formatCurrency(data.summary.totalDiscount), icon: IndianRupee, color: 'text-red-600', bg: 'bg-red-100', isFormatted: true },
    { label: 'Shipping Charged', value: formatCurrency(data.summary.totalShipping), icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-100', isFormatted: true },
  ];

  return (
    <div className="space-y-6">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Sales Report</h1>
          <p className="admin-page-subtitle">Track sales performance over time</p>
        </div>
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex flex-wrap items-end gap-3">
        <div className="admin-field mb-0"><label className="admin-label text-xs">Start Date</label><input type="date" className="admin-input text-sm" value={filters.startDate} onChange={e => setFilters(f => ({ ...f, startDate: e.target.value }))} /></div>
        <div className="admin-field mb-0"><label className="admin-label text-xs">End Date</label><input type="date" className="admin-input text-sm" value={filters.endDate} onChange={e => setFilters(f => ({ ...f, endDate: e.target.value }))} /></div>
        <div className="admin-field mb-0"><label className="admin-label text-xs">Group By</label><select className="admin-input text-sm" value={filters.groupBy} onChange={e => setFilters(f => ({ ...f, groupBy: e.target.value }))}><option value="day">Daily</option><option value="month">Monthly</option></select></div>
        <button onClick={fetchReport} className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700 transition">Apply</button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => (
          <div key={i} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 ${card.bg} rounded-xl flex items-center justify-center shrink-0`}><card.icon size={22} className={card.color} /></div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide truncate">{card.label}</p>
                <p className="text-2xl font-black text-gray-900 mt-0.5">{card.isFormatted ? card.value : card.value.toLocaleString('en-IN')}</p>
                {card.suffix && <p className="text-[10px] text-gray-400 mt-0.5">{card.suffix}</p>}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center gap-2">
          <BarChart3 size={16} className="text-gray-400" /> <span className="font-semibold text-slate-800 text-sm">Sales Breakdown{filters.groupBy === 'day' ? ' (Daily)' : ' (Monthly)'}</span>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>Period</th><th>Orders</th><th>Revenue</th><th>Discount</th><th>Shipping</th></tr>
            </thead>
            <tbody>
              {data.sales.map(row => (
                <tr key={row._id}>
                  <td><span className="text-sm font-medium">{row._id}</span></td>
                  <td><span className="text-sm">{row.totalSales}</span></td>
                  <td><span className="text-sm font-semibold text-green-600">{formatCurrency(row.totalRevenue)}</span></td>
                  <td><span className="text-sm text-red-500">{formatCurrency(row.totalDiscount)}</span></td>
                  <td><span className="text-sm">{formatCurrency(row.totalShipping)}</span></td>
                </tr>
              ))}
              {!data.sales.length && <tr><td colSpan={5} className="admin-empty-cell">No sales data for the selected period</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

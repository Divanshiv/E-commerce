import { useState, useEffect } from 'react';
import { DollarSign, IndianRupee, TrendingUp, ShoppingBag, BarChart3, Percent, Calendar } from 'lucide-react';
import api from '../../lib/api';

export default function AdminEarningReport() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ summary: { grossRevenue: 0, netRevenue: 0, totalDiscount: 0, totalShipping: 0, orderCount: 0 }, monthly: [] });
  const [filters, setFilters] = useState({ startDate: '', endDate: '' });

  useEffect(() => { fetchReport(); }, []);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      const { data: res } = await api.get('/admin/reports/earnings', { params });
      setData(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const formatCurrency = (val) => `₹${(val || 0).toLocaleString('en-IN')}`;
  const { summary } = data;

  const statCards = [
    { label: 'Gross Revenue', value: formatCurrency(summary.grossRevenue), icon: DollarSign, color: 'text-green-600', bg: 'bg-green-100' },
    { label: 'Net Revenue', value: formatCurrency(summary.netRevenue), icon: TrendingUp, color: 'text-blue-600', bg: 'bg-blue-100' },
    { label: 'Total Discounts', value: formatCurrency(summary.totalDiscount), icon: Percent, color: 'text-red-600', bg: 'bg-red-100' },
    { label: 'Shipping Charged', value: formatCurrency(summary.totalShipping), icon: IndianRupee, color: 'text-purple-600', bg: 'bg-purple-100' },
    { label: 'Order Count', value: summary.orderCount.toLocaleString('en-IN'), icon: ShoppingBag, color: 'text-amber-600', bg: 'bg-amber-100' },
  ];

  const marginPercent = summary.grossRevenue > 0 ? ((summary.netRevenue / summary.grossRevenue) * 100).toFixed(1) : 0;

  return (
    <div className="space-y-6">
      <div className="admin-page-header">
        <div><h1 className="admin-page-title">Earning Report</h1><p className="admin-page-subtitle">Revenue and profitability analysis</p></div>
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex flex-wrap items-end gap-3">
        <div className="admin-field mb-0"><label className="admin-label text-xs">Start Date</label><input type="date" className="admin-input text-sm" value={filters.startDate} onChange={e => setFilters(f => ({ ...f, startDate: e.target.value }))} /></div>
        <div className="admin-field mb-0"><label className="admin-label text-xs">End Date</label><input type="date" className="admin-input text-sm" value={filters.endDate} onChange={e => setFilters(f => ({ ...f, endDate: e.target.value }))} /></div>
        <button onClick={fetchReport} className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700 transition">Apply</button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map((card, i) => (
          <div key={i} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 ${card.bg} rounded-xl flex items-center justify-center shrink-0`}><card.icon size={22} className={card.color} /></div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wide truncate">{card.label}</p>
                <p className="text-lg font-bold text-gray-900 mt-0.5 truncate">{card.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 shadow-sm border border-green-100">
        <div className="flex items-center justify-between">
          <div><p className="text-xs font-medium text-green-600 uppercase tracking-wide">Profit Margin</p><p className="text-4xl font-black text-green-700 mt-1">{marginPercent}%</p></div>
          <div className="text-right"><p className="text-xs text-green-500">Net Revenue / Gross Revenue</p><p className="text-sm font-semibold text-green-600 mt-1">{formatCurrency(summary.netRevenue)} / {formatCurrency(summary.grossRevenue)}</p></div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center gap-2"><BarChart3 size={16} className="text-gray-400" /> <span className="font-semibold text-slate-800 text-sm">Monthly Earnings</span></div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Month</th><th>Orders</th><th>Revenue</th></tr></thead>
            <tbody>
              {data.monthly.map(row => (
                <tr key={row._id}>
                  <td><span className="text-sm font-medium">{row._id}</span></td>
                  <td><span className="text-sm">{row.count}</span></td>
                  <td><span className="text-sm font-semibold text-green-600">{formatCurrency(row.revenue)}</span></td>
                </tr>
              ))}
              {!data.monthly.length && <tr><td colSpan={3} className="admin-empty-cell">No data for the selected period</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

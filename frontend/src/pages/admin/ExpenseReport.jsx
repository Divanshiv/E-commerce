import { useState, useEffect } from 'react';
import { Receipt, IndianRupee, BarChart3, Calendar, TrendingDown } from 'lucide-react';
import api from '../../lib/api';

export default function AdminExpenseReport() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ expenses: [], totalExpense: 0 });
  const [filters, setFilters] = useState({ startDate: '', endDate: '' });

  useEffect(() => { fetchReport(); }, []);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      const { data: res } = await api.get('/admin/reports/expenses', { params });
      setData(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const formatCurrency = (val) => `₹${(val || 0).toLocaleString('en-IN')}`;

  if (loading) return <div className="admin-loading-pulse"><div className="admin-skeleton-card" style={{ height: 200 }} /></div>;

  return (
    <div className="space-y-6">
      <div className="admin-page-header">
        <div><h1 className="admin-page-title">Expense Report</h1><p className="admin-page-subtitle">Track operational expenses by category</p></div>
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex flex-wrap items-end gap-3">
        <div className="admin-field mb-0"><label className="admin-label text-xs">Start Date</label><input type="date" className="admin-input text-sm" value={filters.startDate} onChange={e => setFilters(f => ({ ...f, startDate: e.target.value }))} /></div>
        <div className="admin-field mb-0"><label className="admin-label text-xs">End Date</label><input type="date" className="admin-input text-sm" value={filters.endDate} onChange={e => setFilters(f => ({ ...f, endDate: e.target.value }))} /></div>
        <button onClick={fetchReport} className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700 transition">Apply</button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 lg:col-span-2">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center"><TrendingDown size={20} className="text-red-600" /></div>
            <div><h2 className="font-bold text-slate-800">Expenses by Category</h2><p className="text-xs text-gray-400">{data.expenses.length} categories</p></div>
          </div>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Category</th><th>Count</th><th>Total</th></tr></thead>
              <tbody>
                {data.expenses.map(row => (
                  <tr key={row._id}>
                    <td><span className="text-sm font-medium capitalize">{row._id || 'Uncategorized'}</span></td>
                    <td><span className="text-sm">{row.count}</span></td>
                    <td><span className="text-sm font-semibold text-red-600">{formatCurrency(row.total)}</span></td>
                  </tr>
                ))}
                {!data.expenses.length && <tr><td colSpan={3} className="admin-empty-cell">No expenses found</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-xl p-6 shadow-sm border border-red-100">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-red-200 rounded-xl flex items-center justify-center"><IndianRupee size={20} className="text-red-700" /></div>
              <div><p className="text-xs font-medium text-red-600 uppercase tracking-wide">Total Expense</p><p className="text-3xl font-black text-red-700 mt-1">{formatCurrency(data.totalExpense)}</p></div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="font-semibold text-slate-800 text-sm mb-3">Category Breakdown</h3>
            <div className="space-y-3">
              {data.expenses.map(row => {
                const pct = data.totalExpense > 0 ? ((row.total / data.totalExpense) * 100).toFixed(1) : 0;
                return (
                  <div key={row._id}>
                    <div className="flex justify-between text-xs mb-1"><span className="font-medium text-gray-600 capitalize">{row._id || 'Uncategorized'}</span><span className="text-gray-500">{pct}%</span></div>
                    <div className="w-full bg-gray-100 rounded-full h-2"><div className="bg-red-500 h-2 rounded-full" style={{ width: `${pct}%` }} /></div>
                  </div>
                );
              })}
              {!data.expenses.length && <p className="text-xs text-gray-400">No data</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

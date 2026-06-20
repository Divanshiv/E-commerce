import { useState, useEffect } from 'react';
import { Rows, Search, TrendingUp, Star, Eye } from 'lucide-react';
import api from '../../lib/api';

export default function AdminSearchAnalytics() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState([]);
  const [type, setType] = useState('keyword');

  useEffect(() => { fetchAnalytics(); }, [type]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get('/admin/reports/search-analytics', { params: { type } });
      setData(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  if (loading) return <div className="admin-loading-pulse"><div className="admin-skeleton-card" style={{ height: 200 }} /></div>;

  return (
    <div className="space-y-6">
      <div className="admin-page-header">
        <div><h1 className="admin-page-title">Search Analytics</h1><p className="admin-page-subtitle">Most searched products and customer activity</p></div>
        <div className="flex gap-2">
          <button onClick={() => setType('keyword')} className={`px-4 py-2 rounded-lg text-sm font-medium transition ${type === 'keyword' ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}><Search size={14} className="inline mr-1" /> Keywords</button>
          <button onClick={() => setType('customer')} className={`px-4 py-2 rounded-lg text-sm font-medium transition ${type === 'customer' ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}><Eye size={14} className="inline mr-1" /> Customers</button>
        </div>
      </div>

      {type === 'keyword' ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center gap-2">
            <TrendingUp size={16} className="text-gray-400" /> <span className="font-semibold text-slate-800 text-sm">Top Searched Products</span>
          </div>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>#</th><th>Product</th><th>Search Count</th></tr></thead>
              <tbody>
                {data.map((item, i) => (
                  <tr key={item._id}>
                    <td><span className="text-sm text-gray-400 font-mono">{i + 1}</span></td>
                    <td><span className="text-sm font-medium">{item.name}</span></td>
                    <td><span className="text-sm font-semibold">{item.rating?.count || 0}</span></td>
                  </tr>
                ))}
                {!data.length && <tr><td colSpan={3} className="admin-empty-cell">No search data available</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center gap-2">
            <Eye size={16} className="text-gray-400" /> <span className="font-semibold text-slate-800 text-sm">Recent Customers</span>
          </div>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Name</th><th>Email</th><th>Joined</th></tr></thead>
              <tbody>
                {data.map(c => (
                  <tr key={c._id}>
                    <td><span className="text-sm font-medium">{c.name}</span></td>
                    <td><span className="text-sm text-gray-500">{c.email}</span></td>
                    <td><span className="text-sm text-gray-500">{new Date(c.createdAt).toLocaleDateString('en-IN')}</span></td>
                  </tr>
                ))}
                {!data.length && <tr><td colSpan={3} className="admin-empty-cell">No customer data</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

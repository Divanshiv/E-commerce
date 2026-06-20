import { useState, useEffect } from 'react';
import { Monitor, Server, HardDrive, Clock, Globe, Database, Cpu, Activity, RefreshCw } from 'lucide-react';
import api from '../../lib/api';

export default function AdminSystem() {
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchInfo(); }, []);

  const fetchInfo = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/system/info');
      setInfo(data.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  if (loading) return <div className="admin-loading-pulse"><div className="admin-skeleton-card" style={{ height: 300 }} /></div>;

  const formatUptime = (seconds) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return `${days}d ${hours}h ${mins}m`;
  };

  const formatMemory = (bytes) => {
    const mb = bytes / 1024 / 1024;
    return `${mb.toFixed(1)} MB`;
  };

  const statCards = [
    { label: 'Environment', value: info?.environment || '—', icon: Globe, color: 'text-blue-600', bg: 'bg-blue-100' },
    { label: 'Node.js', value: info?.nodeVersion || '—', icon: Cpu, color: 'text-green-600', bg: 'bg-green-100' },
    { label: 'MongoDB', value: info?.mongodb || '—', icon: Database, color: 'text-emerald-600', bg: 'bg-emerald-100' },
    { label: 'Platform', value: info?.platform || '—', icon: Monitor, color: 'text-purple-600', bg: 'bg-purple-100' },
    { label: 'Uptime', value: info?.uptime ? formatUptime(info.uptime) : '—', icon: Clock, color: 'text-amber-600', bg: 'bg-amber-100' },
    { label: 'Memory Usage', value: info?.memoryUsage?.rss ? formatMemory(info.memoryUsage.rss) : '—', icon: HardDrive, color: 'text-red-600', bg: 'bg-red-100' },
  ];

  return (
    <div className="space-y-6">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">System Information</h1>
          <p className="admin-page-subtitle">Server status and environment details</p>
        </div>
        <button className="admin-btn-secondary" onClick={fetchInfo}><RefreshCw size={16} /> Refresh</button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 ${card.bg} rounded-xl flex items-center justify-center shrink-0`}>
                  <Icon size={22} className={card.color} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide truncate">{card.label}</p>
                  <p className="text-lg font-bold text-gray-900 mt-0.5 truncate">{card.value}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {info?.memoryUsage && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center"><Activity size={20} className="text-gray-600" /></div>
            <div><h2 className="font-bold text-slate-800">Memory Details</h2></div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(info.memoryUsage).map(([key, val]) => (
              <div key={key} className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-500 capitalize">{key.replace(/_/g, ' ')}</p>
                <p className="text-sm font-bold text-gray-800 mt-1">{formatMemory(val)}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

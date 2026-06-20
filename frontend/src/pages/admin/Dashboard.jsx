import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Package, Users, ShoppingBag, DollarSign, AlertTriangle,
} from 'lucide-react';
import api from '../../lib/api';

const STATUS_COLORS = {
  pending: '#f59e0b',
  confirmed: '#3b82f6',
  processing: '#8b5cf6',
  shipped: '#6366f1',
  out_for_delivery: '#f97316',
  delivered: '#22c55e',
  cancelled: '#ef4444',
  returned: '#ec4899',
  failed: '#64748b',
};

const STATUS_LABELS = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  processing: 'Processing',
  shipped: 'Shipped',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  returned: 'Returned',
  failed: 'Failed',
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const { data } = await api.get('/admin/dashboard/stats');
      setStats(data.data);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = price =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(price);

  if (loading) {
    return (
      <div className="admin-loading-pulse">
        <div className="admin-grid-4">
          {[...Array(4)].map((_, i) => <div key={i} className="admin-skeleton-card" />)}
        </div>
        <div className="admin-grid-2" style={{ marginTop: 24 }}>
          <div className="admin-skeleton-card" style={{ height: 300 }} />
          <div className="admin-skeleton-card" style={{ height: 300 }} />
        </div>
      </div>
    );
  }

  const { stats: s, recentOrders, lowStockProducts } = stats || {};
  const ordersByStatus = s?.ordersByStatus || [];
  const monthlyOrders = s?.monthlyOrders || [];
  const totalOrdersCount = s?.totalOrders || 0;
  const totalStatusOrders = ordersByStatus.reduce((sum, o) => sum + o.count, 0);

  // Order status breakdown
  const statusBreakdown = Object.keys(STATUS_LABELS).map(key => {
    const found = ordersByStatus.find(o => o._id === key);
    return {
      status: key,
      label: STATUS_LABELS[key],
      count: found?.count || 0,
      color: STATUS_COLORS[key],
      pct: totalStatusOrders > 0 ? ((found?.count || 0) / totalStatusOrders) * 100 : 0,
    };
  }).filter(s => s.count > 0);

  // Monthly trend
  const maxMonthly = Math.max(...monthlyOrders.map(m => m.count), 1);

  return (
    <div className="admin-dashboard-wrapper">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Dashboard</h1>
          <p className="admin-page-subtitle">Overview of your store performance</p>
        </div>
      </div>

      {/* ─── Metrics Grid ─────────────────────────────────────────────────── */}
      <div className="admin-grid-4 admin-metrics-container">
        <div className="admin-stat-card">
          <div className="admin-stat-flex">
            <div>
              <p className="admin-stat-label">Total Revenue</p>
              <p className="admin-stat-value">{formatPrice(s?.totalRevenue || 0)}</p>
            </div>
            <div className="admin-icon-wrap bg-green-light">
              <DollarSign className="icon-green" size={24} />
            </div>
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-flex">
            <div>
              <p className="admin-stat-label">Total Orders</p>
              <p className="admin-stat-value">{totalOrdersCount}</p>
            </div>
            <div className="admin-icon-wrap bg-blue-light">
              <ShoppingBag className="icon-blue" size={24} />
            </div>
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-flex">
            <div>
              <p className="admin-stat-label">Total Products</p>
              <p className="admin-stat-value">{s?.totalProducts || 0}</p>
            </div>
            <div className="admin-icon-wrap bg-purple-light">
              <Package className="icon-purple" size={24} />
            </div>
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-flex">
            <div>
              <p className="admin-stat-label">Total Customers</p>
              <p className="admin-stat-value">{s?.totalUsers || 0}</p>
            </div>
            <div className="admin-icon-wrap bg-orange-light">
              <Users className="icon-orange" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* ─── Charts Row ───────────────────────────────────────────────────── */}
      <div className="admin-grid-2" style={{ marginBottom: 24 }}>
        {/* Order Status Breakdown */}
        <div className="admin-card">
          <div className="admin-widget-header" style={{ padding: '20px 20px 0' }}>
            <h2>Order Status</h2>
          </div>
          <div style={{ padding: 20 }}>
            {statusBreakdown.length > 0 ? (
              <div className="dashboard-status-list">
                {statusBreakdown.map(item => (
                  <div key={item.status} className="dashboard-status-row">
                    <div className="dashboard-status-label">
                      <span
                        className="dashboard-status-dot"
                        style={{ backgroundColor: item.color }}
                      />
                      <span>{item.label}</span>
                    </div>
                    <div className="dashboard-status-bar-track">
                      <div
                        className="dashboard-status-bar-fill"
                        style={{
                          width: `${item.pct}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                    <span className="dashboard-status-count">{item.count}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="admin-empty-state">No orders yet</p>
            )}
          </div>
        </div>

        {/* Monthly Orders Trend */}
        <div className="admin-card">
          <div className="admin-widget-header" style={{ padding: '20px 20px 0' }}>
            <h2>Monthly Orders</h2>
          </div>
          <div style={{ padding: 20 }}>
            {monthlyOrders.length > 0 ? (
              <div className="dashboard-chart-bars">
                {[...monthlyOrders].reverse().map(m => {
                  const barH = (m.count / maxMonthly) * 100;
                  return (
                    <div key={m._id} className="dashboard-chart-col">
                      <div className="dashboard-chart-value">{m.count}</div>
                      <div className="dashboard-chart-bar-track">
                        <div
                          className="dashboard-chart-bar-fill"
                          style={{ height: `${Math.max(4, barH)}%` }}
                        />
                      </div>
                      <div className="dashboard-chart-label">
                        {m._id?.slice(5, 7)}/{m._id?.slice(2, 4)}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="admin-empty-state">No data yet</p>
            )}
          </div>
        </div>
      </div>

      {/* ─── Recent Orders + Low Stock ────────────────────────────────────── */}
      <div className="admin-grid-2">
        <div className="admin-card">
          <div className="admin-widget-header" style={{ padding: '20px 20px 0' }}>
            <h2>Recent Orders</h2>
            <Link to="/admin/orders" className="admin-link">View All</Link>
          </div>
          <div className="admin-list-group" style={{ padding: '0 20px 20px' }}>
            {recentOrders?.map(order => (
              <div key={order._id} className="admin-list-item">
                <div>
                  <p className="admin-item-title">{order.orderNumber}</p>
                  <p className="admin-item-subtitle">{order.user?.name}</p>
                </div>
                <div className="text-right">
                  <p className="admin-item-title">{formatPrice(order.total)}</p>
                  <p className="admin-item-status capitalize">{order.status}</p>
                </div>
              </div>
            ))}
            {!recentOrders?.length && (
              <p className="admin-empty-state">No orders yet</p>
            )}
          </div>
        </div>

        <div className="admin-card">
          <div className="admin-widget-header" style={{ padding: '20px 20px 0' }}>
            <h2>Low Stock Alert</h2>
            <Link to="/admin/products" className="admin-link">View All</Link>
          </div>
          <div className="admin-list-group" style={{ padding: '0 20px 20px' }}>
            {lowStockProducts?.map(product => (
              <div key={product._id} className="admin-list-item">
                <div className="admin-item-flex">
                  <div className="admin-icon-small-wrap bg-red-light">
                    <AlertTriangle className="icon-red" size={18} />
                  </div>
                  <div>
                    <p className="admin-item-title admin-truncate">{product.name}</p>
                    <p className="admin-item-subtitle">
                      {product.sizes?.reduce((sum, s) => sum + s.stock, 0)} units left
                    </p>
                  </div>
                </div>
                <Link to={`/admin/products?id=${product._id}`} className="admin-link">Edit</Link>
              </div>
            ))}
            {!lowStockProducts?.length && (
              <p className="admin-empty-state">All products are well stocked</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

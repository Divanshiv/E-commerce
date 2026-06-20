import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  ChevronDown,
  ChevronUp,
  Clock,
  MapPin,
  CreditCard,
  Truck,
  XCircle,
  AlertCircle,
  ShoppingBag,
  RotateCw,
} from 'lucide-react';
import api from '../lib/api';
import TrackingTimeline from '../components/TrackingTimeline';
import toast from 'react-hot-toast';

const STATUSES = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-blue-100 text-blue-700',
  processing: 'bg-purple-100 text-purple-700',
  shipped: 'bg-indigo-100 text-indigo-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
  out_for_delivery: 'bg-orange-100 text-orange-700',
  returned: 'bg-red-100 text-red-700',
  failed: 'bg-red-100 text-red-700',
};

const STATUS_TAB_COLORS = {
  pending: 'border-yellow-200 bg-yellow-50 text-yellow-600',
  confirmed: 'border-blue-200 bg-blue-50 text-blue-600',
  processing: 'border-purple-200 bg-purple-50 text-purple-600',
  shipped: 'border-indigo-200 bg-indigo-50 text-indigo-600',
  delivered: 'border-green-200 bg-green-50 text-green-600',
  cancelled: 'border-red-200 bg-red-50 text-red-600',
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [cancelling, setCancelling] = useState(null);

  const LIMIT = 10;

  useEffect(() => {
    fetchOrders();
  }, [page, statusFilter]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = { page, limit: LIMIT };
      if (statusFilter !== 'all') params.status = statusFilter;
      const { data } = await api.get('/orders', { params });
      setOrders(data.data.orders);
      setPagination(data.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = price => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const formatDate = date => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const totalPages = pagination ? pagination.pages : 0;

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      setCancelling(orderId);
      await api.put(`/admin/orders/${orderId}/status`, { status: 'cancelled' });
      toast.success('Order cancelled');
      fetchOrders();
    } catch (err) {
      toast.error('Failed to cancel order');
    } finally {
      setCancelling(null);
    }
  };

  // ── Skeleton Loader ──
  if (loading && orders.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="skeleton h-8 w-40 mb-8" />
          <div className="flex gap-2 mb-6">
            {STATUSES.map(s => (
              <div key={s.value} className="skeleton h-9 w-20 rounded-lg" />
            ))}
          </div>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-xl p-6">
                <div className="flex justify-between mb-4">
                  <div className="space-y-2">
                    <div className="skeleton h-4 w-44" />
                    <div className="skeleton h-3 w-24" />
                  </div>
                  <div className="skeleton h-6 w-20 rounded-full" />
                </div>
                <div className="flex gap-4 mb-4">
                  <div className="skeleton w-16 h-16 rounded" />
                  <div className="skeleton w-16 h-16 rounded" />
                  <div className="skeleton w-16 h-16 rounded" />
                </div>
                <div className="flex justify-between pt-4 border-t border-gray-100">
                  <div className="skeleton h-5 w-20" />
                  <div className="skeleton h-4 w-16" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── Error State ──
  if (error && orders.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <h1 className="text-2xl font-bold mb-8">My Orders</h1>
          <div className="text-center py-20">
            <div className="empty-state-icon">
              <AlertCircle size={28} />
            </div>
            <p className="text-gray-500 mb-2">Failed to load orders</p>
            <p className="text-sm text-gray-400 mb-6">{error}</p>
            <button
              onClick={fetchOrders}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition"
            >
              <RotateCw size={16} />
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <h1 className="text-2xl font-bold mb-6">My Orders</h1>

        {/* Status Filter Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {STATUSES.map(s => {
            const isActive = statusFilter === s.value;
            const tabColor = STATUS_TAB_COLORS[s.value];
            return (
              <button
                key={s.value}
                onClick={() => { setStatusFilter(s.value); setPage(1); }}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap border transition-all ${
                  isActive
                    ? (tabColor || 'bg-red-50 border-red-200 text-red-600')
                    : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>

        {/* Loading overlay for filter changes */}
        {loading && (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600" />
          </div>
        )}

        {/* Empty State */}
        {!loading && orders.length === 0 && (
          <div className="text-center py-20">
            <div className="empty-state-icon">
              <ShoppingBag size={28} />
            </div>
            <p className="text-gray-500 mb-1">No orders found</p>
            <p className="text-sm text-gray-400 mb-6">
              {statusFilter !== 'all'
                ? `You don't have any ${statusFilter} orders.`
                : "You haven't placed any orders yet."}
            </p>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition"
            >
              Start Shopping
            </Link>
          </div>
        )}

        {/* Order Cards */}
        {!loading && orders.length > 0 && (
          <>
            <div className="space-y-4">
              {orders.map(order => {
                const isExpanded = expandedOrder === order._id;
                const canCancel = order.status === 'pending' || order.status === 'confirmed';

                return (
                  <div key={order._id} className="bg-white rounded-xl overflow-hidden border border-gray-100">
                    {/* Card Header */}
                    <div
                      onClick={() => setExpandedOrder(isExpanded ? null : order._id)}
                      className="p-5 cursor-pointer hover:bg-gray-50/50 transition"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="shrink-0">
                            <Package size={18} className="text-gray-400" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-gray-900 truncate">
                              #{order.orderNumber}
                            </p>
                            <p className="text-xs text-gray-400">{formatDate(order.createdAt)}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
                              STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {order.status.replace(/_/g, ' ')}
                          </span>
                          {isExpanded ? (
                            <ChevronUp size={18} className="text-gray-400 shrink-0" />
                          ) : (
                            <ChevronDown size={18} className="text-gray-400 shrink-0" />
                          )}
                        </div>
                      </div>

                      {/* Thumbnails */}
                      <div className="flex gap-3">
                        {order.items.slice(0, 4).map((item, i) => (
                          item.image ? (
                            <img
                              key={i}
                              src={item.image}
                              alt={item.name}
                              className="w-14 h-14 object-cover rounded-lg bg-gray-100"
                              onError={(e) => { e.target.onerror = null; e.target.style.display = 'none'; }}
                            />
                          ) : (
                            <div
                              key={`fb-${i}`}
                              className="w-14 h-14 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 shrink-0"
                            >
                              <Package size={20} />
                            </div>
                          )
                        ))}
                        {order.items.length > 4 && (
                          <div className="w-14 h-14 bg-gray-100 rounded-lg flex items-center justify-center text-xs font-medium text-gray-500">
                            +{order.items.length - 4}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Expandable Details */}
                    {isExpanded && (
                      <div className="border-t border-gray-100">
                        {/* All Items */}
                        <div className="px-5 py-4 space-y-3">
                          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Items</p>
                          {order.items.map((item, i) => (
                            <div key={i} className="flex items-center gap-3">
                              {item.image ? (
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-12 h-12 object-cover rounded-lg bg-gray-100 shrink-0"
                                  onError={(e) => { e.target.onerror = null; e.target.style.display = 'none'; }}
                                />
                              ) : (
                                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 shrink-0">
                                  <Package size={18} />
                                </div>
                              )}
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                                <p className="text-xs text-gray-400">
                                  {item.size && `Size: ${item.size} · `}{item.quantity} × {formatPrice(item.price)}
                                </p>
                              </div>
                              <p className="text-sm font-semibold text-gray-900 shrink-0">
                                {formatPrice(item.price * item.quantity)}
                              </p>
                            </div>
                          ))}
                        </div>

                        {/* Order Summary */}
                        <div className="px-5 py-4 bg-gray-50/50 space-y-2">
                          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Order Summary</p>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Subtotal</span>
                            <span className="font-medium">{formatPrice(order.subtotal)}</span>
                          </div>
                          {order.discount > 0 && (
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-500">Discount</span>
                              <span className="font-medium text-green-600">-{formatPrice(order.discount)}</span>
                            </div>
                          )}
                          {(order.shippingCharges ?? 0) > 0 ? (
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-500">Shipping</span>
                              <span className="font-medium">{formatPrice(order.shippingCharges)}</span>
                            </div>
                          ) : (
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-500">Shipping</span>
                              <span className="font-medium text-green-600">Free</span>
                            </div>
                          )}
                          <div className="flex justify-between text-sm pt-2 border-t border-gray-200">
                            <span className="font-semibold">Total</span>
                            <span className="font-bold text-base">{formatPrice(order.total)}</span>
                          </div>
                        </div>

                        {/* Payment & Address */}
                        <div className="px-5 py-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Payment</p>
                            <div className="flex items-center gap-2 text-sm">
                              <CreditCard size={14} className="text-gray-400 shrink-0" />
                              <span className="capitalize">{order.payment?.method || 'N/A'}</span>
                              {order.payment?.status && (
                                <span className={`text-xs font-medium ${order.payment.status === 'paid' ? 'text-green-600' : 'text-yellow-600'}`}>
                                  · {order.payment.status}
                                </span>
                              )}
                            </div>
                          </div>
                          {order.address && (
                            <div>
                              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Delivery</p>
                              <div className="flex items-start gap-2 text-sm">
                                <MapPin size={14} className="text-gray-400 shrink-0 mt-0.5" />
                                <span className="text-gray-600">
                                  {order.address.street}, {order.address.city}, {order.address.state} {order.address.pincode}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Tracking Timeline */}
                        {order.trackingUpdates && order.trackingUpdates.length > 0 && (
                          <div className="px-5 py-4 border-t border-gray-100">
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Tracking</p>
                            <TrackingTimeline updates={order.trackingUpdates} orderStatus={order.status} compact />
                          </div>
                        )}

                        {/* Action Buttons */}
                        <div className="px-5 py-4 border-t border-gray-100 flex flex-wrap gap-2">
                          {canCancel && (
                            <button
                              onClick={(e) => { e.stopPropagation(); handleCancelOrder(order._id); }}
                              disabled={cancelling === order._id}
                              className="btn-cancel"
                            >
                              <XCircle size={14} />
                              {cancelling === order._id ? 'Cancelling...' : 'Cancel Order'}
                            </button>
                          )}
                          {(order.status === 'shipped' || order.status === 'out_for_delivery' || order.status === 'delivered') && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toast.success('Tracking: ' + (order.trackingNumber || 'Not available'));
                              }}
                              className="btn-view"
                            >
                              <Truck size={14} />
                              Track Delivery
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="pagination-btn"
                >
                  Prev
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className={`pagination-btn ${p === page ? 'active' : ''}`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="pagination-btn"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

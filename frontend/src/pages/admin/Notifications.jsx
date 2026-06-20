import { useState, useEffect } from 'react';
import { Bell, CheckCheck, Trash2, Info, AlertTriangle, ShoppingBag, Clock } from 'lucide-react';
import api from '../../lib/api';

const iconMap = {
  order: ShoppingBag,
  warning: AlertTriangle,
  info: Info,
};

const colorMap = {
  order: 'bg-blue-light',
  warning: 'bg-red-light',
  info: 'bg-purple-light',
};

export default function AdminNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all' | 'unread'

  useEffect(() => { fetchNotifications(); }, [filter]);

  const fetchNotifications = async () => {
    try {
      const unreadParam = filter === 'unread' ? '?unread=true' : '';
      const { data } = await api.get(`/admin/notifications${unreadParam}`);
      setNotifications(data.data.notifications);
      setUnreadCount(data.data.unreadCount);
    } catch (err) {
      console.error('Error fetching notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id) => {
    try {
      await api.patch(`/admin/notifications/${id}/read`);
      fetchNotifications();
    } catch (err) {
      console.error('Error marking as read:', err);
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/admin/notifications/read-all');
      fetchNotifications();
    } catch (err) {
      console.error('Error marking all as read:', err);
    }
  };

  const timeAgo = (date) => {
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  };

  if (loading) {
    return (
      <div className="admin-loading-pulse">
        <div className="admin-skeleton-card" style={{ height: 300 }} />
      </div>
    );
  }

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Notifications</h1>
          <p className="admin-page-subtitle">{unreadCount} unread</p>
        </div>
        <div className="admin-header-actions">
          <div className="admin-filter-tabs">
            <button
              className={`admin-filter-tab ${filter === 'all' ? 'is-active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All
            </button>
            <button
              className={`admin-filter-tab ${filter === 'unread' ? 'is-active' : ''}`}
              onClick={() => setFilter('unread')}
            >
              Unread
            </button>
          </div>
          {unreadCount > 0 && (
            <button className="admin-btn-secondary" onClick={markAllRead}>
              <CheckCheck size={16} /> Mark All Read
            </button>
          )}
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-timeline">
          {notifications.map(notif => {
            const Icon = iconMap[notif.type] || Bell;
            const colorClass = colorMap[notif.type] || 'bg-blue-light';
            return (
              <div
                key={notif._id}
                className={`admin-timeline-item ${!notif.read ? 'is-unread' : ''}`}
                onClick={() => !notif.read && markAsRead(notif._id)}
              >
                <div className={`admin-timeline-icon ${colorClass}`}>
                  <Icon size={18} className="icon-blue" />
                </div>
                <div className="admin-timeline-content">
                  <div className="admin-timeline-header">
                    <span className="admin-timeline-title">{notif.title}</span>
                    <span className="admin-timeline-time">
                      <Clock size={12} />
                      {timeAgo(notif.createdAt)}
                    </span>
                  </div>
                  <p className="admin-timeline-message">{notif.message}</p>
                </div>
                {!notif.read && <div className="admin-timeline-dot" />}
              </div>
            );
          })}
          {!notifications.length && (
            <div className="admin-empty-state">
              <Bell size={40} className="text-slate-300" />
              <p>No notifications</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

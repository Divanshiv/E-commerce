import { useState, useEffect, useCallback } from 'react';
import { Outlet, Link, useLocation, NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Ticket,
  Truck,
  LogOut,
  Tags,
  ClipboardList,
  Menu,
  X,
  Settings,
  ChevronDown,
  Bell,
  BarChart3,
  TrendingUp,
  Star,
  Store,
  CreditCard,
  Laugh,
  Megaphone,
  UserCog,
  MessageSquare,
  IndianRupee,
  Globe,
  Mail,
  MessageCircle,
  Fingerprint,
  Shield,
  Zap,
  BrainCircuit,
  Monitor,
  DollarSign,
  UserPlus,
  Rows,
  Shapes,
  Hash,
  Clock,
  MapPin,
  Receipt,
  ShoppingCart,
  Puzzle,
  FileText,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import NotificationDropdown from '../../components/NotificationDropdown';
import LiveSystemIndicator from '../../components/LiveSystemIndicator';

// ─── Sidebar Navigation Data ─────────────────────────────────────────────────
// Sectioned, hierarchical structure matching the Grofresh reference

const sidebarSections = [
  {
    title: null,
    items: [
      { path: '/admin', icon: LayoutDashboard, label: 'Dashboard', exact: true },
    ],
  },

  // ── Product Management ──────────────────────────────────────────────────────
  {
    title: 'Product Management',
    items: [
      {
        icon: Package,
        label: 'Products',
        children: [
          { path: '/admin/products', label: 'Product List' },
          { path: '/admin/products/bulk-import', label: 'Bulk Import' },
          { path: '/admin/products/limited-stock', label: 'Limited Stock' },
        ],
      },
      { path: '/admin/categories', icon: Tags, label: 'Categories' },
      { path: '/admin/attributes', icon: Shapes, label: 'Attributes' },
      { path: '/admin/tags', icon: Hash, label: 'Tags' },
      { path: '/admin/brands', icon: Store, label: 'Brands' },
      { path: '/admin/inventory', icon: ClipboardList, label: 'Inventory' },
    ],
  },

  // ── Order Management ────────────────────────────────────────────────────────
  {
    title: 'Order Management',
    items: [
      {
        icon: ShoppingBag,
        label: 'Orders',
        children: [
          { path: '/admin/orders', label: 'All Orders' },
          { path: '/admin/orders/pending', label: 'Pending' },
          { path: '/admin/orders/confirmed', label: 'Confirmed' },
          { path: '/admin/orders/processing', label: 'Processing' },
          { path: '/admin/orders/delivered', label: 'Delivered' },
          { path: '/admin/orders/cancelled', label: 'Cancelled' },
        ],
      },
    ],
  },

  // ── Promotion Management ────────────────────────────────────────────────────
  {
    title: 'Promotion Management',
    items: [
      { path: '/admin/coupons', icon: Ticket, label: 'Coupons' },
      { path: '/admin/banners', icon: Megaphone, label: 'Banners' },
      { path: '/admin/flash-deals', icon: Zap, label: 'Flash Deals' },
      { path: '/admin/notifications', icon: Bell, label: 'Notifications' },
    ],
  },

  // ── Staff Management ────────────────────────────────────────────────────────
  {
    title: 'Staff Management',
    items: [
      { path: '/admin/roles', icon: Shield, label: 'Custom Roles' },
      { path: '/admin/employees', icon: UserPlus, label: 'Employees' },
      { path: '/admin/delivery-men', icon: Truck, label: 'Delivery Men' },
    ],
  },

  // ── User Management ─────────────────────────────────────────────────────────
  {
    title: 'Customer Management',
    items: [
      { path: '/admin/customers', icon: Users, label: 'Customers' },
      { path: '/admin/reviews', icon: Star, label: 'Reviews' },
      { path: '/admin/conversations', icon: MessageCircle, label: 'Conversations' },
    ],
  },

  // ── POS ─────────────────────────────────────────────────────────────────────
  {
    title: 'Point of Sale',
    items: [
      { path: '/admin/pos', icon: ShoppingCart, label: 'POS Terminal' },
    ],
  },

  // ── Reports & Analytics ─────────────────────────────────────────────────────
  {
    title: 'Reports & Analytics',
    items: [
      { path: '/admin/reports/sales', icon: TrendingUp, label: 'Sales Report' },
      { path: '/admin/reports/orders', icon: BarChart3, label: 'Order Report' },
      { path: '/admin/reports/earnings', icon: DollarSign, label: 'Earning Report' },
      { path: '/admin/reports/expenses', icon: Receipt, label: 'Expense Report' },
      { path: '/admin/reports/search-analytics', icon: Rows, label: 'Search Analytics' },
    ],
  },

  // ── Content ─────────────────────────────────────────────────────────────────
  {
    title: 'Content Management',
    items: [
      { path: '/admin/pages', icon: FileText, label: 'Page Content' },
    ],
  },

  // ── Business Settings ───────────────────────────────────────────────────────
  {
    title: 'Business Settings',
    items: [
      {
        icon: Settings,
        label: 'Settings',
        children: [
          { path: '/admin/settings/store', label: 'Store Setup' },
          { path: '/admin/settings/payment', label: 'Payment' },
          { path: '/admin/settings/mail', label: 'Mail Config' },
          { path: '/admin/settings/sms', label: 'SMS Config' },
          { path: '/admin/settings/firebase', label: 'Firebase' },
          { path: '/admin/settings/social-login', label: 'Social Login' },
          { path: '/admin/settings/recaptcha', label: 'reCAPTCHA' },
          { path: '/admin/settings/otp', label: 'OTP Setup' },
          { path: '/admin/settings/third-party', label: 'Third Party APIs' },
        ],
      },
      { path: '/admin/shipment', icon: Truck, label: 'Shipping' },
      { path: '/admin/delivery-charge', icon: MapPin, label: 'Delivery Charge' },
      { path: '/admin/currencies', icon: Globe, label: 'Currencies' },
      { path: '/admin/time-slots', icon: Clock, label: 'Time Slots' },
    ],
  },

  // ── System ──────────────────────────────────────────────────────────────────
  {
    title: 'System',
    items: [
      { path: '/admin/social-media', icon: Globe, label: 'Social Media' },
      { path: '/admin/system', icon: Monitor, label: 'System Info' },
      { path: '/admin/addons', icon: Puzzle, label: 'Addons' },
      { path: '/admin/ai-config', icon: BrainCircuit, label: 'AI Configuration' },
    ],
  },
];

// ─── Collapsible Submenu Component ────────────────────────────────────────────
function SidebarSubmenu({ icon: Icon, label, children, location, isAnyChildActive, onToggle, isOpen }) {
  return (
    <div className={`sk-nav-group ${isAnyChildActive ? 'is-parent-active' : ''}`}>
      <button
        className={`sk-nav-group-toggle ${isAnyChildActive ? 'is-active' : ''}`}
        onClick={onToggle}
        aria-expanded={isOpen}
      >
        <Icon size={20} />
        <span>{label}</span>
        <span className={`sk-nav-chevron ${isOpen ? 'is-rotated' : ''}`}>
          <ChevronDown size={16} />
        </span>
      </button>
      <div className={`sk-nav-submenu ${isOpen ? 'is-open' : ''}`}>
        {children.map(child => {
          const isChildActive = child.exact
            ? location.pathname.startsWith(child.path)
            : location.pathname === child.path;
          return (
            <NavLink
              key={child.path}
              to={child.path}
              className={`sk-nav-subitem ${isChildActive ? 'is-active' : ''}`}
              end={child.exact}
            >
              <span className="sk-nav-dot" />
              <span>{child.label}</span>
            </NavLink>
          );
        })}
      </div>
    </div>
  );
}

// ─── Main Admin Layout ────────────────────────────────────────────────────────
export default function AdminLayout() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState({});

  // Close sidebar on route change (mobile)
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location.pathname]);

  // Detect mobile
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 1024);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Auto-open groups containing active route
  useEffect(() => {
    const newExpanded = { ...expandedGroups };
    let changed = false;

    sidebarSections.forEach(section => {
      section.items.forEach(item => {
        if (item.children) {
          const isAnyChildActive = item.children.some(child =>
            location.pathname.startsWith(child.path)
          );
          const key = item.label;
          if (isAnyChildActive && !newExpanded[key]) {
            newExpanded[key] = true;
            changed = true;
          }
        }
      });
    });

    if (changed) setExpandedGroups(newExpanded);
    // Only on mount / location change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  const toggleGroup = useCallback((key) => {
    setExpandedGroups(prev => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const toggleSidebar = () => setIsSidebarOpen(o => !o);

  return (
    <div className="sk-admin-layout">
      {/* ─── Overlay (mobile) ────────────────────────────────────────────────── */}
      {isSidebarOpen && isMobile && (
        <div className="sk-sidebar-overlay" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* ─── Sidebar ─────────────────────────────────────────────────────────── */}
      <aside className={`sk-admin-sidebar ${isSidebarOpen ? 'is-open' : ''}`}>
        {/* Brand */}
        <div className="sk-admin-sidebar-header">
          <Link to="/admin" className="sk-admin-logo">
            Kalaah<span className="text-primary">.</span>
          </Link>
          <p className="sk-admin-brand-tag">Admin Terminal v2.0</p>
        </div>

        {/* Navigation */}
        <nav className="sk-admin-nav">
          {sidebarSections.map((section, sIdx) => (
            <div key={sIdx} className="sk-nav-section">
              {section.title && (
                <div className="sk-nav-section-title">
                  <span>{section.title}</span>
                </div>
              )}

              {section.items.map((item, iIdx) => {
                // Plain link
                if (!item.children) {
                  const isActive = item.exact
                    ? location.pathname === item.path
                    : location.pathname.startsWith(item.path);

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      className={`sk-nav-link ${isActive ? 'is-active' : ''}`}
                      end={item.exact}
                    >
                      <item.icon size={20} />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                }

                // Group with children
                const isAnyChildActive = item.children.some(child =>
                  location.pathname.startsWith(child.path)
                );
                const groupKey = item.label;
                const isOpen = expandedGroups[groupKey] || isAnyChildActive;

                return (
                  <SidebarSubmenu
                    key={groupKey}
                    icon={item.icon}
                    label={item.label}
                    location={location}
                    isAnyChildActive={isAnyChildActive}
                    isOpen={isOpen}
                    onToggle={() => toggleGroup(groupKey)}
                  >
                    {item.children}
                  </SidebarSubmenu>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="sk-admin-sidebar-footer">
          <div
            className={`sk-admin-status-badge ${user?.role === 'admin' ? 'is-verified' : 'is-warning'}`}
          >
            <div className="sk-admin-pulse-dot" />
            <span>{user?.role === 'admin' ? 'Admin Access Verified' : 'Check Access Role'}</span>
          </div>

          <div className="sk-admin-profile-pill">
            <div className="sk-admin-avatar">{user?.name?.charAt(0).toUpperCase() || 'A'}</div>
            <div className="sk-admin-user-meta">
              <span className="sk-admin-user-name">{user?.name || 'Admin'}</span>
              <span className="sk-admin-user-role">{user?.role || 'Admin'}</span>
            </div>
            <button onClick={logout} className="sk-admin-logout-trigger" title="Sign Out">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* ─── Main Panel ──────────────────────────────────────────────────────── */}
      <div className="sk-admin-main">
        {/* Top Header Bar */}
        <header className="sk-admin-header">
          <div className="sk-admin-header-start">
            <button onClick={toggleSidebar} className="sk-admin-menu-toggle">
              {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <div className="sk-admin-breadcrumb">
              <span className="sk-admin-current-page">
                {location.pathname === '/admin'
                  ? 'Dashboard'
                  : location.pathname.split('/').filter(Boolean).slice(1).join(' / ').replace(/-/g, ' ')}
              </span>
            </div>
          </div>

          <div className="sk-admin-header-end">
            <LiveSystemIndicator />
            <NotificationDropdown />
          </div>
        </header>

        {/* Page Content */}
        <main className="sk-admin-content-area">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

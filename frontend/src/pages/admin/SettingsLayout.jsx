import { Outlet, NavLink } from 'react-router-dom';
import { Store, CreditCard, Mail, MessageSquare, Fingerprint, Globe, Shield, Smartphone, Zap, Settings } from 'lucide-react';

const SETTINGS_TABS = [
  { path: '/admin/settings/store', label: 'Store Setup', icon: Store },
  { path: '/admin/settings/payment', label: 'Payment', icon: CreditCard },
  { path: '/admin/settings/mail', label: 'Mail Config', icon: Mail },
  { path: '/admin/settings/sms', label: 'SMS Config', icon: MessageSquare },
  { path: '/admin/settings/firebase', label: 'Firebase', icon: Fingerprint },
  { path: '/admin/settings/social-login', label: 'Social Login', icon: Globe },
  { path: '/admin/settings/recaptcha', label: 'reCAPTCHA', icon: Shield },
  { path: '/admin/settings/otp', label: 'OTP Setup', icon: Smartphone },
  { path: '/admin/settings/third-party', label: 'Third Party APIs', icon: Zap },
];

export default function SettingsLayout() {
  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center"><Settings size={20} className="text-gray-600" /></div>
        <div>
          <h1 className="admin-page-title mb-0">Business Settings</h1>
          <p className="text-xs text-gray-400">Manage your store configuration</p>
        </div>
      </div>

      <div className="flex gap-6">
        <nav className="w-48 shrink-0 space-y-1">
          {SETTINGS_TABS.map(tab => (
            <NavLink
              key={tab.path}
              to={tab.path}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition ${isActive ? 'bg-red-50 text-red-700 border border-red-100' : 'text-gray-600 hover:bg-gray-50 border border-transparent'}`
              }
            >
              <tab.icon size={16} />
              <span>{tab.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="flex-1 min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

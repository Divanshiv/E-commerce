import { useState, useEffect } from 'react';
import {
  Save,
  CreditCard,
  Smartphone,
  Wallet,
  Eye,
  EyeOff,
  CheckCircle,
  XCircle,
  IndianRupee,
  Shield,
  Globe,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

const METHODS = [
  {
    key: 'card',
    label: 'Credit / Debit Cards',
    icon: CreditCard,
    color: 'text-blue-600',
    bg: 'bg-blue-100',
    desc: 'Visa, Mastercard, Rupay & more',
    gateway: 'razorpay',
  },
  {
    key: 'google_pay',
    label: 'Google Pay',
    icon: Smartphone,
    color: 'text-green-600',
    bg: 'bg-green-100',
    desc: 'Pay using Google Pay UPI',
    gateway: 'razorpay',
    testField: {
      label: 'Test UPI ID',
      configKey: 'googlePayTestId',
      placeholder: 'success@razorpay',
    },
    testIdHint: (
      <span>
        Use <span className="font-mono">success@razorpay</span> to simulate a successful UPI payment
        in test mode
      </span>
    ),
  },
  {
    key: 'phonepe',
    label: 'PhonePe',
    icon: Smartphone,
    color: 'text-purple-600',
    bg: 'bg-purple-100',
    desc: 'Pay using PhonePe UPI',
    gateway: 'razorpay',
    testField: {
      label: 'Test UPI ID',
      configKey: 'phonePeTestId',
      placeholder: 'success@razorpay',
    },
    testIdHint: (
      <span>
        Use <span className="font-mono">success@razorpay</span> to simulate a successful UPI payment
        in test mode
      </span>
    ),
  },
  {
    key: 'paytm_wallet',
    label: 'Paytm Wallet',
    icon: Wallet,
    color: 'text-blue-500',
    bg: 'bg-blue-50',
    desc: 'Pay using Paytm balance, UPI & cards',
    gateway: 'razorpay',
  },
];

const TEST_CARDS = [
  { type: 'visa', label: 'Visa', number: '4111 1111 1111 1111', expiry: '12/28', cvv: '123', holder: 'Test User' },
  { type: 'mastercard', label: 'Mastercard', number: '5555 5555 5555 4444', expiry: '12/28', cvv: '123', holder: 'Test User' },
  { type: 'rupay', label: 'Rupay', number: '6069 8888 8888 8888', expiry: '12/28', cvv: '123', holder: 'Test User' },
  { type: 'amex', label: 'Amex', number: '3782 822463 10005', expiry: '12/28', cvv: '1234', holder: 'Test User' },
  { type: 'maestro', label: 'Maestro', number: '5000 0000 0000 0610', expiry: '12/28', cvv: '123', holder: 'Test User' },
];

export default function AdminSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(null);
  const [showKey, setShowKey] = useState(false);
  const [config, setConfig] = useState({
    razorpayKeyId: '',
    currency: 'INR',
    codEnabled: true,
    codCharges: 30,
    allowedMethods: ['card', 'google_pay', 'phonepe', 'paytm_wallet', 'cod'],
    googlePayTestId: 'success@razorpay',
    phonePeTestId: 'success@razorpay',
  });

  const isRazorpayConfigured = config.razorpayKeyId?.length > 0;
  const activeMethods = config.allowedMethods || [];

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const { data } = await api.get('/admin/payment-config');
      setConfig(data.data.config);
    } catch (error) {
      toast.error('Failed to load payment config — server may be down');
    } finally {
      setLoading(false);
    }
  };

  const persistConfig = async (updatedConfig, successMsg = 'Settings saved') => {
    try {
      setSaving(true);
      const { data } = await api.put('/admin/payment-config', updatedConfig);
      setConfig(data.data.config);
      toast.success(successMsg);
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const toggleMethod = async key => {
    const updated = activeMethods.includes(key)
      ? activeMethods.filter(m => m !== key)
      : [...activeMethods, key];
    const newConfig = { ...config, allowedMethods: updated };
    setToggling(key);
    setConfig(newConfig);
    const ok = await persistConfig(newConfig, updated.includes(key) ? `${key.replace('_', ' ')} enabled` : `${key.replace('_', ' ')} disabled`);
    if (!ok) fetchConfig();
    setToggling(null);
  };

  const toggleCod = async () => {
    const newConfig = { ...config, codEnabled: !config.codEnabled };
    setToggling('cod');
    setConfig(newConfig);
    const ok = await persistConfig(newConfig, newConfig.codEnabled ? 'COD enabled' : 'COD disabled');
    if (!ok) fetchConfig();
    setToggling(null);
  };

  const selectTestCard = type => {
    const card = TEST_CARDS.find(c => c.type === type);
    if (card) {
      setConfig({
        ...config,
        testCardType: card.type,
        testCardNumber: card.number,
        testCardExpiry: card.expiry,
        testCardCvv: card.cvv,
        testCardHolder: card.holder,
      });
    }
  };

  const handleSave = async () => {
    await persistConfig(config, 'Payment settings saved');
  };

  if (loading) {
    return (
      <div className="admin-loading-pulse space-y-4">
        <div className="admin-skeleton-card" />
        <div className="admin-skeleton-card" />
      </div>
    );
  }

  const ToggleSwitch = ({ isEnabled, onClick, loading: togglingLoading }) => (
    <button
      type="button"
      onClick={onClick}
      disabled={togglingLoading}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 ${
        isEnabled ? 'bg-green-500' : 'bg-gray-300'
      } ${togglingLoading ? 'cursor-wait' : 'cursor-pointer'}`}
      role="switch"
      aria-checked={isEnabled}
    >
      {togglingLoading ? (
        <span className="inline-flex items-center justify-center w-full">
          <Loader2 size={12} className="text-white animate-spin" />
        </span>
      ) : (
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
            isEnabled ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      )}
    </button>
  );

  return (
    <div>
      <h1 className="admin-page-title">Payment Settings</h1>

      <div className="grid gap-6 max-w-2xl">
        {/* ─── Razorpay Gateway ──────────────────────────────────────────────── */}
        <div className="admin-widget-card">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
              <CreditCard size={20} className="text-blue-600" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-800">Razorpay Gateway</h2>
              <p className="text-xs text-gray-400">Primary payment gateway — all online payments route through Razorpay</p>
            </div>
            {isRazorpayConfigured ? (
              <span className="ml-auto flex items-center gap-1.5 text-xs font-medium text-green-600 bg-green-50 px-3 py-1.5 rounded-full">
                <CheckCircle size={12} /> Configured
              </span>
            ) : (
              <span className="ml-auto flex items-center gap-1.5 text-xs font-medium text-amber-600 bg-amber-50 px-3 py-1.5 rounded-full">
                <XCircle size={12} /> Not configured
              </span>
            )}
          </div>

          <div className="space-y-5">
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">Razorpay Key ID</label>
              <div className="relative">
                <input
                  type={showKey ? 'text' : 'password'}
                  value={config.razorpayKeyId}
                  onChange={e => setConfig({ ...config, razorpayKeyId: e.target.value })}
                  placeholder="rzp_test_..."
                  className="w-full border border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm focus:ring-2 focus:ring-red-500 font-mono"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                Found in{' '}
                <a href="https://dashboard.razorpay.com" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline inline-flex items-center gap-0.5">
                  Razorpay Dashboard <ExternalLink size={10} />
                </a>{' '}
                → Settings → API Keys
              </p>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1.5">Currency</label>
              <select
                value={config.currency}
                onChange={e => setConfig({ ...config, currency: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-red-500 max-w-[240px]"
              >
                <option value="INR">INR — Indian Rupee (₹)</option>
                <option value="USD">USD — US Dollar ($)</option>
              </select>
            </div>
          </div>
        </div>

        {/* ─── Payment Methods ───────────────────────────────────────────────── */}
        {METHODS.map(method => {
          const Icon = method.icon;
          const isEnabled = activeMethods.includes(method.key);
          const isToggling = toggling === method.key;

          if (method.key === 'card') {
            return (
              <div key={method.key} className={`admin-widget-card transition ${!isEnabled ? 'opacity-60' : ''}`}>
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-10 h-10 ${method.bg} rounded-xl flex items-center justify-center`}>
                    <Icon size={20} className={method.color} />
                  </div>
                  <div className="flex-1">
                    <h2 className="font-semibold text-gray-800">{method.label}</h2>
                    <div className="flex items-center gap-2">
                      <p className="text-xs text-gray-400">{method.desc}</p>
                      {isEnabled && (
                        <span className="text-[10px] font-semibold text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">{config.currency}</span>
                      )}
                    </div>
                  </div>
                  <ToggleSwitch isEnabled={isEnabled} onClick={() => toggleMethod(method.key)} loading={isToggling} />
                </div>

                {isEnabled && (
                  <div className="ml-[52px] space-y-4">
                    <div>
                      <p className="text-xs font-medium text-gray-500 mb-2">Accepted Card Networks</p>
                      <div className="flex flex-wrap gap-2">
                        {[
                          { name: 'Visa', color: 'bg-blue-50 text-blue-700 border-blue-200' },
                          { name: 'Mastercard', color: 'bg-orange-50 text-orange-700 border-orange-200' },
                          { name: 'Rupay', color: 'bg-green-50 text-green-700 border-green-200' },
                          { name: 'American Express', color: 'bg-purple-50 text-purple-700 border-purple-200' },
                          { name: 'Maestro', color: 'bg-gray-50 text-gray-700 border-gray-200' },
                        ].map(card => (
                          <span key={card.name} className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[11px] font-semibold ${card.color}`}>
                            <CreditCard size={11} /> {card.name}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-gray-100 pt-4">
                      <p className="text-xs font-medium text-gray-500 mb-3">Saved Test Card</p>
                      <div className="mb-3">
                        <label className="text-[11px] font-medium text-gray-400 block mb-1 uppercase tracking-wider">Select Card</label>
                        <select
                          value={config.testCardType || 'visa'}
                          onChange={e => selectTestCard(e.target.value)}
                          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500"
                        >
                          {TEST_CARDS.map(card => (
                            <option key={card.type} value={card.type}>{card.label}</option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-2.5">
                        <div>
                          <label className="text-[11px] font-medium text-gray-400 block mb-1 uppercase tracking-wider">Cardholder Name</label>
                          <input type="text" value={config.testCardHolder || ''} onChange={e => setConfig({ ...config, testCardHolder: e.target.value })} placeholder="John Doe" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500" />
                        </div>
                        <div>
                          <label className="text-[11px] font-medium text-gray-400 block mb-1 uppercase tracking-wider">Card Number</label>
                          <input type="text" value={config.testCardNumber || ''} onChange={e => setConfig({ ...config, testCardNumber: e.target.value })} placeholder="4111 1111 1111 1111" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-red-500" />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[11px] font-medium text-gray-400 block mb-1 uppercase tracking-wider">Expiry Date</label>
                            <input type="text" value={config.testCardExpiry || ''} onChange={e => setConfig({ ...config, testCardExpiry: e.target.value })} placeholder="MM/YY" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-red-500" />
                          </div>
                          <div>
                            <label className="text-[11px] font-medium text-gray-400 block mb-1 uppercase tracking-wider">CVV</label>
                            <input type="password" value={config.testCardCvv || ''} onChange={e => setConfig({ ...config, testCardCvv: e.target.value })} placeholder="123" maxLength={4} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm font-mono focus:ring-2 focus:ring-red-500" />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 py-2">
                      <div className="flex items-center gap-1.5 text-xs text-gray-500">
                        <Shield size={13} className="text-green-500" /> 3D Secure Authentication
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-gray-500">
                        <Globe size={13} className="text-blue-500" /> International Cards
                      </div>
                    </div>
                  </div>
                )}

                {!isRazorpayConfigured && isEnabled && (
                  <p className="text-xs text-amber-600 flex items-center gap-1 mt-2">
                    <XCircle size={10} /> Requires Razorpay key to be configured above
                  </p>
                )}
              </div>
            );
          }

          return (
            <div key={method.key} className={`admin-widget-card transition ${!isEnabled ? 'opacity-60' : ''}`}>
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-10 h-10 ${method.bg} rounded-xl flex items-center justify-center`}>
                  <Icon size={20} className={method.color} />
                </div>
                <div className="flex-1">
                  <h2 className="font-semibold text-gray-800">{method.label}</h2>
                  <div className="flex items-center gap-2">
                    <p className="text-xs text-gray-400">{method.desc}</p>
                    {isEnabled && (
                      <>
                        <span className="text-[10px] font-semibold text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">{config.currency}</span>
                        <span className="text-[10px] font-medium text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">UPI</span>
                      </>
                    )}
                  </div>
                </div>
                <ToggleSwitch isEnabled={isEnabled} onClick={() => toggleMethod(method.key)} loading={isToggling} />
              </div>

              {isEnabled && (
                <div className="ml-[52px] space-y-4">
                  <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
                    <p className="text-xs text-blue-700">
                      <strong>How it works:</strong> {method.label} is powered by <strong>Razorpay UPI</strong>. When customers select this option, they will see Razorpay's UPI payment sheet where they can choose their preferred UPI app. No separate merchant account is needed.
                    </p>
                  </div>

                  {method.testField && (
                    <div>
                      <label className="text-xs font-medium text-gray-500 block mb-1">{method.testField.label}</label>
                      <input
                        type="text"
                        value={config[method.testField.configKey] || ''}
                        onChange={e => setConfig({ ...config, [method.testField.configKey]: e.target.value })}
                        placeholder={method.testField.placeholder}
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-red-500 font-mono"
                      />
                      <p className="text-xs text-gray-400 mt-1">{method.testIdHint}</p>
                    </div>
                  )}

                  {!isRazorpayConfigured && (
                    <p className="text-xs text-amber-600 flex items-center gap-1">
                      <XCircle size={10} /> Razorpay key must be configured first
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {/* ─── COD ───────────────────────────────────────────────────────────── */}
        <div className="admin-widget-card">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
              <IndianRupee size={20} className="text-amber-600" />
            </div>
            <div className="flex-1">
              <h2 className="font-semibold text-gray-800">Cash on Delivery</h2>
              <p className="text-xs text-gray-400">Pay when the order arrives</p>
            </div>
            <ToggleSwitch isEnabled={config.codEnabled} onClick={toggleCod} loading={toggling === 'cod'} />
          </div>

          {config.codEnabled && (
            <div className="ml-[52px]">
              <label className="text-sm font-medium text-gray-700 block mb-1.5">COD Charges (₹)</label>
              <input
                type="number"
                value={config.codCharges}
                onChange={e => setConfig({ ...config, codCharges: Number(e.target.value) })}
                min={0}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-2 focus:ring-red-500 max-w-[200px]"
              />
              <p className="text-xs text-gray-400 mt-1">Extra charge applied to COD orders</p>
            </div>
          )}
        </div>

        {/* ─── Save Button ───────────────────────────────────────────────────── */}
        <div className="admin-widget-card">
          <div className="flex items-center gap-3">
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 bg-red-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-red-700 transition disabled:opacity-50 text-sm"
            >
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {saving ? 'Saving...' : 'Save All Settings'}
            </button>
            <p className="text-xs text-gray-400">Toggles auto-save immediately, other fields need Save</p>
          </div>
        </div>
      </div>
    </div>
  );
}

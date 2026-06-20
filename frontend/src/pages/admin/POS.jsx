import { useState, useEffect } from 'react';
import { ShoppingCart, Search, X, Plus, Minus, Trash2, User, Phone, Mail, Check, CreditCard, IndianRupee, Landmark } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function AdminPOS() {
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [productSearch, setProductSearch] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [placing, setPlacing] = useState(false);
  const [customerForm, setCustomerForm] = useState({ name: '', email: '', phone: '' });

  useEffect(() => { fetchProducts(); }, []);

  const fetchProducts = async () => {
    try {
      const params = {};
      if (productSearch) params.search = productSearch;
      const { data } = await api.get('/admin/pos/products', { params });
      setProducts(data.data.products);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    if (productSearch) fetchProducts();
    else if (products.length === 0) fetchProducts();
  }, [productSearch]);

  const searchCustomers = async (q) => {
    if (!q) { setCustomers([]); return; }
    try {
      const { data } = await api.get('/admin/pos/customers', { params: { search: q } });
      setCustomers(data.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    const timer = setTimeout(() => searchCustomers(customerSearch), 300);
    return () => clearTimeout(timer);
  }, [customerSearch]);

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(i => i.product === product._id);
      if (existing) {
        return prev.map(i => i.product === product._id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { product: product._id, name: product.name, price: product.salePrice || product.price, quantity: 1, image: product.images?.[0]?.url || '' }];
    });
  };

  const updateQty = (productId, delta) => {
    setCart(prev => prev.map(i => {
      if (i.product === productId) {
        const newQty = Math.max(1, i.quantity + delta);
        return { ...i, quantity: newQty };
      }
      return i;
    }));
  };

  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(i => i.product !== productId));
  };

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const handlePlaceOrder = async () => {
    if (!selectedCustomer) { toast.error('Please select a customer'); return; }
    if (cart.length === 0) { toast.error('Cart is empty'); return; }
    setPlacing(true);
    try {
      const items = cart.map(i => ({ product: i.product, quantity: i.quantity, price: i.price, name: i.name }));
      await api.post('/admin/pos/orders', {
        customerId: selectedCustomer._id,
        items,
        subtotal,
        discount: 0,
        shippingCharges: 0,
        total: subtotal,
        paymentMethod,
        address: {},
      });
      toast.success('Order placed successfully!');
      setCart([]);
      setSelectedCustomer(null);
    } catch (err) { toast.error('Error placing order'); }
    finally { setPlacing(false); }
  };

  const handleCreateCustomer = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/admin/pos/customers', customerForm);
      setSelectedCustomer(data.data);
      setShowCustomerModal(false);
      toast.success('Customer created');
    } catch (err) { toast.error('Error creating customer'); }
  };

  return (
    <div className="flex gap-4 h-[calc(100vh-7rem)]">
      <div className="flex-1 flex flex-col bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-3 border-b border-gray-100">
          <div className="admin-search-wrap">
            <Search size={18} />
            <input type="text" className="admin-search-input" placeholder="Search products by name..." value={productSearch} onChange={e => setProductSearch(e.target.value)} />
            {productSearch && <button className="admin-search-clear" onClick={() => setProductSearch('')}><X size={16} /></button>}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-3">
          {loading ? (
            <div className="text-center text-sm text-gray-400 py-8">Loading products...</div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {products.map(product => (
                <button key={product._id} onClick={() => addToCart(product)} className="bg-gray-50 rounded-xl p-3 text-left hover:bg-gray-100 hover:shadow-sm transition border border-gray-100">
                  <div className="w-full aspect-square bg-gray-200 rounded-lg mb-2 flex items-center justify-center text-2xl overflow-hidden">
                    {product.images?.[0]?.url ? <img src={product.images[0].url} alt={product.name} className="w-full h-full object-cover" /> : '📦'}
                  </div>
                  <p className="text-xs font-medium text-slate-800 line-clamp-2 leading-relaxed">{product.name}</p>
                  <p className="text-sm font-bold text-red-600 mt-1">₹{product.salePrice || product.price}</p>
                </button>
              ))}
              {!products.length && <div className="col-span-full text-center text-sm text-gray-400 py-8">No products found</div>}
            </div>
          )}
        </div>
      </div>

      <div className="w-96 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col">
        <div className="p-4 border-b border-gray-100">
          <h2 className="font-bold text-slate-800 flex items-center gap-2"><ShoppingCart size={18} /> POS Cart</h2>
        </div>

        <div className="p-3 border-b border-gray-100">
          {selectedCustomer ? (
            <div className="flex items-center justify-between bg-green-50 rounded-lg p-2.5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-green-200 rounded-full flex items-center justify-center"><User size={14} className="text-green-700" /></div>
                <div><p className="text-sm font-medium text-green-800">{selectedCustomer.name}</p><p className="text-xs text-green-600">{selectedCustomer.phone || selectedCustomer.email}</p></div>
              </div>
              <button onClick={() => setSelectedCustomer(null)} className="text-gray-400 hover:text-red-500"><X size={16} /></button>
            </div>
          ) : (
            <div>
              <div className="relative">
                <input type="text" className="w-full border border-gray-200 rounded-lg pl-8 pr-3 py-2 text-sm focus:ring-2 focus:ring-red-500 outline-none" placeholder="Search customer..." value={customerSearch} onChange={e => setCustomerSearch(e.target.value)} />
                <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
              </div>
              {customers.length > 0 && (
                <div className="mt-2 border border-gray-200 rounded-lg max-h-32 overflow-y-auto">
                  {customers.map(c => (
                    <button key={c._id} onClick={() => { setSelectedCustomer(c); setCustomers([]); setCustomerSearch(''); }} className="w-full text-left px-3 py-2 hover:bg-gray-50 text-sm flex items-center gap-2 border-b border-gray-50 last:border-0">
                      <User size={14} className="text-gray-400" />
                      <span className="font-medium">{c.name}</span>
                      <span className="text-gray-400">{c.phone || c.email}</span>
                    </button>
                  ))}
                </div>
              )}
              <button onClick={() => setShowCustomerModal(true)} className="text-xs text-blue-600 hover:underline mt-1.5">+ Create new customer</button>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {cart.length === 0 ? (
            <div className="text-center text-sm text-gray-400 py-8">Cart is empty. Click products to add.</div>
          ) : (
            cart.map(item => (
              <div key={item.product} className="flex items-center gap-2 bg-gray-50 rounded-lg p-2">
                <div className="w-10 h-10 bg-gray-200 rounded-lg flex items-center justify-center text-base shrink-0 overflow-hidden">
                  {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" /> : '📦'}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-slate-800 truncate">{item.name}</p>
                  <p className="text-xs font-bold text-red-600">₹{item.price} × {item.quantity}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => updateQty(item.product, -1)} className="w-6 h-6 rounded bg-gray-200 flex items-center justify-center hover:bg-gray-300"><Minus size={12} /></button>
                  <span className="text-sm font-semibold w-6 text-center">{item.quantity}</span>
                  <button onClick={() => updateQty(item.product, 1)} className="w-6 h-6 rounded bg-gray-200 flex items-center justify-center hover:bg-gray-300"><Plus size={12} /></button>
                </div>
                <button onClick={() => removeFromCart(item.product)} className="text-gray-400 hover:text-red-500"><Trash2 size={14} /></button>
              </div>
            ))
          )}
        </div>

        <div className="border-t border-gray-100 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Subtotal</span>
            <span className="text-lg font-bold text-slate-800">₹{subtotal}</span>
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Payment Method</label>
            <div className="flex gap-2">
              {[
                { key: 'cod', label: 'COD', icon: IndianRupee },
                { key: 'card', label: 'Card', icon: CreditCard },
                { key: 'upi', label: 'UPI', icon: Landmark },
              ].map(m => (
                <button key={m.key} onClick={() => setPaymentMethod(m.key)} className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition ${paymentMethod === m.key ? 'bg-red-50 border-red-300 text-red-700' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}>
                  <m.icon size={14} /> {m.label}
                </button>
              ))}
            </div>
          </div>
          <button onClick={handlePlaceOrder} disabled={placing || cart.length === 0 || !selectedCustomer} className="w-full py-3 bg-red-600 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-red-700 transition disabled:opacity-50">
            <Check size={16} /> {placing ? 'Placing Order...' : `Place Order — ₹${subtotal}`}
          </button>
        </div>
      </div>

      {showCustomerModal && (
        <div className="admin-modal-overlay" onClick={() => setShowCustomerModal(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h3>New Customer</h3>
              <button className="admin-modal-close" onClick={() => setShowCustomerModal(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleCreateCustomer}>
              <div className="admin-modal-body space-y-3">
                <div className="admin-field"><label className="admin-label">Name</label><input className="admin-input" value={customerForm.name} onChange={e => setCustomerForm(f => ({ ...f, name: e.target.value }))} required /></div>
                <div className="admin-field"><label className="admin-label">Phone</label><input className="admin-input" value={customerForm.phone} onChange={e => setCustomerForm(f => ({ ...f, phone: e.target.value }))} /></div>
                <div className="admin-field"><label className="admin-label">Email</label><input className="admin-input" type="email" value={customerForm.email} onChange={e => setCustomerForm(f => ({ ...f, email: e.target.value }))} /></div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="admin-btn-secondary" onClick={() => setShowCustomerModal(false)}>Cancel</button>
                <button type="submit" className="admin-btn-primary"><Check size={16} /> Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

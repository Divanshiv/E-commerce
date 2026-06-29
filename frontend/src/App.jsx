import { lazy, Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import ErrorBoundary from './components/ErrorBoundary';

// Layout
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import ChatBot from './components/ChatBot';

// Lazy-loaded pages
const Home = lazy(() => import('./pages/Home'));
const Products = lazy(() => import('./pages/Products'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const Orders = lazy(() => import('./pages/Orders'));
const WishlistPage = lazy(() => import('./pages/Wishlist'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const OrderSuccess = lazy(() => import('./pages/OrderSuccess'));
const AuthCallback = lazy(() => import('./pages/AuthCallback'));

// Lazy-loaded admin pages
const AdminLayout = lazy(() => import('./pages/admin/Layout'));
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'));
const AdminCategories = lazy(() => import('./pages/admin/Categories'));
const AdminProducts = lazy(() => import('./pages/admin/Products'));
const AdminInventory = lazy(() => import('./pages/admin/Inventory'));
const AdminOrders = lazy(() => import('./pages/admin/Orders'));
const AdminCustomers = lazy(() => import('./pages/admin/Customers'));
const AdminCoupons = lazy(() => import('./pages/admin/Coupons'));
const AdminShipment = lazy(() => import('./pages/admin/Shipment'));
const AdminSettings = lazy(() => import('./pages/admin/Settings'));
const AdminBrands = lazy(() => import('./pages/admin/Brands'));
const AdminNotifications = lazy(() => import('./pages/admin/Notifications'));
const AdminReviews = lazy(() => import('./pages/admin/Reviews'));
const AdminAttributes = lazy(() => import('./pages/admin/Attributes'));
const AdminTags = lazy(() => import('./pages/admin/Tags'));
const AdminBanners = lazy(() => import('./pages/admin/Banners'));
const AdminFlashDeals = lazy(() => import('./pages/admin/FlashDeals'));
const AdminDeliveryMen = lazy(() => import('./pages/admin/DeliveryMen'));
const AdminTimeSlots = lazy(() => import('./pages/admin/TimeSlots'));
const AdminRoles = lazy(() => import('./pages/admin/Roles'));
const AdminEmployees = lazy(() => import('./pages/admin/Employees'));
const AdminConversations = lazy(() => import('./pages/admin/Conversations'));
const AdminDeliveryCharge = lazy(() => import('./pages/admin/DeliveryCharge'));
const AdminCurrencies = lazy(() => import('./pages/admin/Currencies'));
const AdminSocialMedia = lazy(() => import('./pages/admin/SocialMedia'));
const AdminPages = lazy(() => import('./pages/admin/Pages'));
const AdminPOS = lazy(() => import('./pages/admin/POS'));
const AdminSystem = lazy(() => import('./pages/admin/System'));
const AdminAddons = lazy(() => import('./pages/admin/Addons'));
const AdminAIConfig = lazy(() => import('./pages/admin/AIConfig'));
const SettingsLayout = lazy(() => import('./pages/admin/SettingsLayout'));
const AdminStoreSettings = lazy(() => import('./pages/admin/StoreSettings'));
const AdminMailSettings = lazy(() => import('./pages/admin/MailSettings'));
const AdminSMSSettings = lazy(() => import('./pages/admin/SMSSettings'));
const AdminFirebaseSettings = lazy(() => import('./pages/admin/FirebaseSettings'));
const AdminSocialLoginSettings = lazy(() => import('./pages/admin/SocialLoginSettings'));
const AdminRecaptchaSettings = lazy(() => import('./pages/admin/RecaptchaSettings'));
const AdminOTPSettings = lazy(() => import('./pages/admin/OTPSettings'));
const AdminThirdPartySettings = lazy(() => import('./pages/admin/ThirdPartySettings'));
const AdminSalesReport = lazy(() => import('./pages/admin/SalesReport'));
const AdminOrderReport = lazy(() => import('./pages/admin/OrderReport'));
const AdminEarningReport = lazy(() => import('./pages/admin/EarningReport'));
const AdminExpenseReport = lazy(() => import('./pages/admin/ExpenseReport'));
const AdminSearchAnalytics = lazy(() => import('./pages/admin/SearchAnalytics'));

// Protected Route
import ProtectedRoute from './components/ProtectedRoute';

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600" />
    </div>
  );
}

function App() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <div className={`min-h-screen flex flex-col ${isAdminRoute ? 'bg-admin' : 'bg-white'}`}>
            {!isAdminRoute && <Navbar />}
            <main className={isAdminRoute ? 'admin-main-wrapper' : 'flex-1'}>
              <ErrorBoundary>
                <Suspense fallback={<PageLoader />}>
                  <Routes>
                    {/* Public Buyer Routes */}
                    <Route path="/" element={<Home />} />
                    <Route path="/products" element={<Products />} />
                    <Route path="/product/:slug" element={<ProductDetail />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route path="/auth/callback" element={<AuthCallback />} />

                    {/* Protected Buyer Routes */}
                    <Route element={<ProtectedRoute />}>
                      <Route path="/cart" element={<Cart />} />
                      <Route path="/checkout" element={<Checkout />} />
                      <Route path="/orders" element={<Orders />} />
                      <Route path="/wishlist" element={<WishlistPage />} />
                      <Route path="/order-success/:orderId" element={<OrderSuccess />} />
                    </Route>

                    {/* Admin Routes */}
                    <Route element={<ProtectedRoute adminOnly />}>
                      <Route path="/admin" element={<AdminLayout />}>
                        <Route index element={<AdminDashboard />} />
                        <Route path="categories" element={<AdminCategories />} />
                        <Route path="products" element={<AdminProducts />} />
                        <Route path="products/bulk-import" element={<AdminProducts />} />
                        <Route path="products/limited-stock" element={<AdminProducts />} />
                        <Route path="inventory" element={<AdminInventory />} />
                        <Route path="orders" element={<AdminOrders />} />
                        <Route path="orders/pending" element={<AdminOrders />} />
                        <Route path="orders/confirmed" element={<AdminOrders />} />
                        <Route path="orders/processing" element={<AdminOrders />} />
                        <Route path="orders/delivered" element={<AdminOrders />} />
                        <Route path="orders/cancelled" element={<AdminOrders />} />
                        <Route path="customers" element={<AdminCustomers />} />
                        <Route path="coupons" element={<AdminCoupons />} />
                        <Route path="shipment" element={<AdminShipment />} />
                        <Route path="brands" element={<AdminBrands />} />
                        <Route path="notifications" element={<AdminNotifications />} />
                        <Route path="reviews" element={<AdminReviews />} />
                        <Route path="attributes" element={<AdminAttributes />} />
                        <Route path="tags" element={<AdminTags />} />
                        <Route path="banners" element={<AdminBanners />} />
                        <Route path="flash-deals" element={<AdminFlashDeals />} />
                        <Route path="delivery-men" element={<AdminDeliveryMen />} />
                        <Route path="time-slots" element={<AdminTimeSlots />} />
                        <Route path="roles" element={<AdminRoles />} />
                        <Route path="employees" element={<AdminEmployees />} />
                        <Route path="conversations" element={<AdminConversations />} />
                        <Route path="delivery-charge" element={<AdminDeliveryCharge />} />
                        <Route path="currencies" element={<AdminCurrencies />} />
                        <Route path="social-media" element={<AdminSocialMedia />} />
                        <Route path="pages" element={<AdminPages />} />
                        <Route path="pos" element={<AdminPOS />} />
                        <Route path="system" element={<AdminSystem />} />
                        <Route path="addons" element={<AdminAddons />} />
                        <Route path="ai-config" element={<AdminAIConfig />} />
                        <Route path="settings" element={<SettingsLayout />}>
                          <Route index element={<AdminStoreSettings />} />
                          <Route path="store" element={<AdminStoreSettings />} />
                          <Route path="payment" element={<AdminSettings />} />
                          <Route path="mail" element={<AdminMailSettings />} />
                          <Route path="sms" element={<AdminSMSSettings />} />
                          <Route path="firebase" element={<AdminFirebaseSettings />} />
                          <Route path="social-login" element={<AdminSocialLoginSettings />} />
                          <Route path="recaptcha" element={<AdminRecaptchaSettings />} />
                          <Route path="otp" element={<AdminOTPSettings />} />
                          <Route path="third-party" element={<AdminThirdPartySettings />} />
                        </Route>
                        <Route path="reports/sales" element={<AdminSalesReport />} />
                        <Route path="reports/orders" element={<AdminOrderReport />} />
                        <Route path="reports/earnings" element={<AdminEarningReport />} />
                        <Route path="reports/expenses" element={<AdminExpenseReport />} />
                        <Route path="reports/search-analytics" element={<AdminSearchAnalytics />} />
                      </Route>
                    </Route>
                  </Routes>
                </Suspense>
              </ErrorBoundary>
            </main>
            {!isAdminRoute && <Footer />}
            {!isAdminRoute && <CartDrawer />}
            {!isAdminRoute && <ChatBot />}
          </div>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;

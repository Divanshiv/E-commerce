import { Router } from 'express';
import multer from 'multer';
import { verifyToken, requireAdmin } from '../middleware/auth.js';
import {
  getAdminProducts, createProduct, updateProduct, deleteProduct,
  uploadProductImages, deleteProductImage, getInventoryStats, bulkUpdateStock,
} from '../controllers/product.controller.js';
import { getAdminBrands, createBrand, updateBrand, deleteBrand } from '../controllers/brand.controller.js';
import {
  getAdminOrders, updateOrderStatus, getAdminOrder, getDashboardStats, addTrackingUpdate,
} from '../controllers/order.controller.js';
import { getCustomers, getCustomerStats } from '../controllers/auth.controller.js';
import {
  getAdminCoupons, getAdminCoupon, createCoupon, updateCoupon, deleteCoupon, toggleCouponStatus,
} from '../controllers/coupon.controller.js';
import {
  getAdminCategories, getCategoryStats, createCategory, updateCategory, deleteCategory,
} from '../controllers/category.controller.js';
import { getShipmentConfig, updateShipmentConfig } from '../controllers/shipment.controller.js';
import { getPaymentConfig, updatePaymentConfig } from '../controllers/payment.controller.js';
import {
  getNotifications, getUnreadCount, markAsRead, markAllAsRead,
} from '../controllers/notification.controller.js';
import {
  getAttributes, getAttribute, createAttribute, updateAttribute, deleteAttribute, toggleAttributeStatus,
} from '../controllers/attribute.controller.js';
import { getTags, createTag, updateTag, deleteTag, toggleTagStatus } from '../controllers/tag.controller.js';
import {
  getBanners, getBanner, createBanner, updateBanner, deleteBanner, toggleBannerStatus,
} from '../controllers/banner.controller.js';
import {
  getFlashDeals, getFlashDeal, createFlashDeal, updateFlashDeal, deleteFlashDeal,
  toggleFlashDealStatus, addFlashDealProduct, removeFlashDealProduct, getFlashDealProducts,
} from '../controllers/flashDeal.controller.js';
import {
  getDeliveryMen, getDeliveryMan, createDeliveryMan, updateDeliveryMan, deleteDeliveryMan,
  toggleDeliveryManStatus, updateApplicationStatus, assignToOrder, getDeliveryManReviews,
} from '../controllers/deliveryMan.controller.js';
import { getTimeSlots, createTimeSlot, updateTimeSlot, deleteTimeSlot, toggleTimeSlotStatus } from '../controllers/timeSlot.controller.js';
import { getRoles, getRole, createRole, updateRole, deleteRole, toggleRoleStatus } from '../controllers/customRole.controller.js';
import { getEmployees, getEmployee, createEmployee, updateEmployee, deleteEmployee, toggleEmployeeStatus } from '../controllers/employee.controller.js';
import {
  getConversations, getConversation, getMessages, sendMessage, closeConversation,
} from '../controllers/conversation.controller.js';
import {
  getDeliveryChargeConfig, updateDeliveryChargeConfig, addAreaCharge, updateAreaCharge, deleteAreaCharge,
} from '../controllers/deliveryCharge.controller.js';
import { getCurrencies, createCurrency, updateCurrency, deleteCurrency, setDefaultCurrency } from '../controllers/currency.controller.js';
import {
  getSettings, updateSetting, updateSettingsBulk,
  getStoreSetup, updateStoreSetup,
  getMailConfig, updateMailConfig,
  getSMSConfig, updateSMSConfig,
  getFirebaseConfig, updateFirebaseConfig,
  getSocialLoginConfig, updateSocialLoginConfig,
  getRecaptchaConfig, updateRecaptchaConfig,
  getOTPConfig, updateOTPConfig,
  getThirdPartyConfig, updateThirdPartyConfig,
  toggleMaintenanceMode,
} from '../controllers/businessSetting.controller.js';
import { getPageContent, getAllPages, updatePageContent, togglePageStatus } from '../controllers/pageContent.controller.js';
import { getSocialMedia, createSocialMedia, updateSocialMedia, deleteSocialMedia, toggleSocialMediaStatus } from '../controllers/socialMedia.controller.js';
import { getSalesReport, getOrderReport, getEarningReport, getExpenseReport, getSearchAnalytics } from '../controllers/report.controller.js';
import {
  getOrderForAdmin, updatePaymentStatus, switchPaymentMethod, addPaymentReferenceCode,
  updateTimeSlot as updateOrderTimeSlot, updateShipping, verifyOfflinePayment, generateInvoice, exportOrders,
} from '../controllers/orderExt.controller.js';
import { posGetProducts, posGetCustomers, posCreateCustomer, posPlaceOrder, posGetOrders } from '../controllers/pos.controller.js';
import { getSystemInfo, cleanDatabase, getAIconfig, updateAIconfig, getAddons, toggleAddon } from '../controllers/system.controller.js';

const router = Router();
const upload = multer({ dest: '/tmp/uploads/' });

router.use(verifyToken, requireAdmin);

// ─── Dashboard ───────────────────────────────────────────────────────────────
router.get('/dashboard/stats', getDashboardStats);

// ─── Products ────────────────────────────────────────────────────────────────
router.get('/products', getAdminProducts);
router.post('/products', createProduct);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);
router.post('/products/:id/images', upload.array('images', 5), uploadProductImages);
router.delete('/products/:id/images/:imageId', deleteProductImage);

// ─── Inventory ───────────────────────────────────────────────────────────────
router.get('/inventory/stats', getInventoryStats);
router.post('/inventory/bulk-update', bulkUpdateStock);

// ─── Brands ──────────────────────────────────────────────────────────────────
router.get('/brands', getAdminBrands);
router.post('/brands', createBrand);
router.put('/brands/:id', updateBrand);
router.delete('/brands/:id', deleteBrand);

// ─── Categories ──────────────────────────────────────────────────────────────
router.get('/categories', getAdminCategories);
router.get('/categories/stats', getCategoryStats);
router.post('/categories', createCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

// ─── Orders ──────────────────────────────────────────────────────────────────
router.get('/orders', getAdminOrders);
router.get('/orders/:id', getOrderForAdmin);
router.put('/orders/:id/status', updateOrderStatus);
router.post('/orders/:id/tracking', addTrackingUpdate);
router.put('/orders/:id/payment-status', updatePaymentStatus);
router.put('/orders/:id/switch-payment', switchPaymentMethod);
router.post('/orders/:id/payment-reference', addPaymentReferenceCode);
router.put('/orders/:id/time-slot', updateOrderTimeSlot);
router.put('/orders/:id/shipping', updateShipping);
router.get('/orders/:id/verify-offline-payment/:status', verifyOfflinePayment);
router.get('/orders/:id/invoice', generateInvoice);
router.post('/orders/:id/assign-delivery', assignToOrder);
router.get('/orders/export/:status', exportOrders);

// ─── Customers ───────────────────────────────────────────────────────────────
router.get('/customers', getCustomers);
router.get('/customers/stats', getCustomerStats);

// ─── Coupons ─────────────────────────────────────────────────────────────────
router.get('/coupons', getAdminCoupons);
router.get('/coupons/:id', getAdminCoupon);
router.post('/coupons', createCoupon);
router.put('/coupons/:id', updateCoupon);
router.delete('/coupons/:id', deleteCoupon);
router.patch('/coupons/:id/toggle', toggleCouponStatus);

// ─── Notifications ───────────────────────────────────────────────────────────
router.get('/notifications', getNotifications);
router.get('/notifications/unread-count', getUnreadCount);
router.patch('/notifications/:id/read', markAsRead);
router.patch('/notifications/read-all', markAllAsRead);

// ─── Shipment ────────────────────────────────────────────────────────────────
router.get('/shipment', getShipmentConfig);
router.put('/shipment', updateShipmentConfig);

// ─── Payment Config ──────────────────────────────────────────────────────────
router.get('/payment-config', getPaymentConfig);
router.put('/payment-config', updatePaymentConfig);

// ─── Attributes ──────────────────────────────────────────────────────────────
router.get('/attributes', getAttributes);
router.get('/attributes/:id', getAttribute);
router.post('/attributes', createAttribute);
router.put('/attributes/:id', updateAttribute);
router.delete('/attributes/:id', deleteAttribute);
router.patch('/attributes/:id/toggle', toggleAttributeStatus);

// ─── Tags ────────────────────────────────────────────────────────────────────
router.get('/tags', getTags);
router.post('/tags', createTag);
router.put('/tags/:id', updateTag);
router.delete('/tags/:id', deleteTag);
router.patch('/tags/:id/toggle', toggleTagStatus);

// ─── Banners ─────────────────────────────────────────────────────────────────
router.get('/banners', getBanners);
router.get('/banners/:id', getBanner);
router.post('/banners', createBanner);
router.put('/banners/:id', updateBanner);
router.delete('/banners/:id', deleteBanner);
router.patch('/banners/:id/toggle', toggleBannerStatus);

// ─── Flash Deals ─────────────────────────────────────────────────────────────
router.get('/flash-deals', getFlashDeals);
router.get('/flash-deals/:id', getFlashDeal);
router.post('/flash-deals', createFlashDeal);
router.put('/flash-deals/:id', updateFlashDeal);
router.delete('/flash-deals/:id', deleteFlashDeal);
router.patch('/flash-deals/:id/toggle', toggleFlashDealStatus);
router.post('/flash-deals/:id/products', addFlashDealProduct);
router.delete('/flash-deals/:id/products/:productId', removeFlashDealProduct);
router.get('/flash-deals/:id/available-products', getFlashDealProducts);

// ─── Delivery Men ────────────────────────────────────────────────────────────
router.get('/delivery-men', getDeliveryMen);
router.get('/delivery-men/:id', getDeliveryMan);
router.post('/delivery-men', createDeliveryMan);
router.put('/delivery-men/:id', updateDeliveryMan);
router.delete('/delivery-men/:id', deleteDeliveryMan);
router.patch('/delivery-men/:id/toggle', toggleDeliveryManStatus);
router.patch('/delivery-men/:id/application/:status', updateApplicationStatus);
router.get('/delivery-men/:id/reviews', getDeliveryManReviews);

// ─── Time Slots ──────────────────────────────────────────────────────────────
router.get('/time-slots', getTimeSlots);
router.post('/time-slots', createTimeSlot);
router.put('/time-slots/:id', updateTimeSlot);
router.delete('/time-slots/:id', deleteTimeSlot);
router.patch('/time-slots/:id/toggle', toggleTimeSlotStatus);

// ─── Custom Roles (RBAC) ─────────────────────────────────────────────────────
router.get('/roles', getRoles);
router.get('/roles/:id', getRole);
router.post('/roles', createRole);
router.put('/roles/:id', updateRole);
router.delete('/roles/:id', deleteRole);
router.patch('/roles/:id/toggle', toggleRoleStatus);

// ─── Employees ───────────────────────────────────────────────────────────────
router.get('/employees', getEmployees);
router.get('/employees/:id', getEmployee);
router.post('/employees', createEmployee);
router.put('/employees/:id', updateEmployee);
router.delete('/employees/:id', deleteEmployee);
router.patch('/employees/:id/toggle', toggleEmployeeStatus);

// ─── Conversations ───────────────────────────────────────────────────────────
router.get('/conversations', getConversations);
router.get('/conversations/:id', getConversation);
router.get('/conversations/:id/messages', getMessages);
router.post('/conversations/:id/messages', sendMessage);
router.patch('/conversations/:id/close', closeConversation);

// ─── Delivery Charge ─────────────────────────────────────────────────────────
router.get('/delivery-charge', getDeliveryChargeConfig);
router.put('/delivery-charge', updateDeliveryChargeConfig);
router.post('/delivery-charge/areas', addAreaCharge);
router.put('/delivery-charge/areas/:areaId', updateAreaCharge);
router.delete('/delivery-charge/areas/:areaId', deleteAreaCharge);

// ─── Currencies ──────────────────────────────────────────────────────────────
router.get('/currencies', getCurrencies);
router.post('/currencies', createCurrency);
router.put('/currencies/:id', updateCurrency);
router.delete('/currencies/:id', deleteCurrency);
router.patch('/currencies/:id/default', setDefaultCurrency);

// ─── Business Settings ───────────────────────────────────────────────────────
router.get('/settings', getSettings);
router.put('/settings', updateSetting);
router.post('/settings/bulk', updateSettingsBulk);
router.get('/settings/store', getStoreSetup);
router.put('/settings/store', updateStoreSetup);
router.post('/settings/maintenance/toggle', toggleMaintenanceMode);
router.get('/settings/mail', getMailConfig);
router.put('/settings/mail', updateMailConfig);
router.get('/settings/sms', getSMSConfig);
router.put('/settings/sms', updateSMSConfig);
router.get('/settings/firebase', getFirebaseConfig);
router.put('/settings/firebase', updateFirebaseConfig);
router.get('/settings/social-login', getSocialLoginConfig);
router.put('/settings/social-login', updateSocialLoginConfig);
router.get('/settings/recaptcha', getRecaptchaConfig);
router.put('/settings/recaptcha', updateRecaptchaConfig);
router.get('/settings/otp', getOTPConfig);
router.put('/settings/otp', updateOTPConfig);
router.get('/settings/third-party', getThirdPartyConfig);
router.put('/settings/third-party', updateThirdPartyConfig);

// ─── Page Content ────────────────────────────────────────────────────────────
router.get('/pages', getAllPages);
router.get('/pages/:page', getPageContent);
router.put('/pages/:page', updatePageContent);
router.patch('/pages/:page/toggle', togglePageStatus);

// ─── Social Media ────────────────────────────────────────────────────────────
router.get('/social-media', getSocialMedia);
router.post('/social-media', createSocialMedia);
router.put('/social-media/:id', updateSocialMedia);
router.delete('/social-media/:id', deleteSocialMedia);
router.patch('/social-media/:id/toggle', toggleSocialMediaStatus);

// ─── Reports ─────────────────────────────────────────────────────────────────
router.get('/reports/sales', getSalesReport);
router.get('/reports/orders', getOrderReport);
router.get('/reports/earnings', getEarningReport);
router.get('/reports/expenses', getExpenseReport);
router.get('/reports/search-analytics', getSearchAnalytics);

// ─── POS ─────────────────────────────────────────────────────────────────────
router.get('/pos/products', posGetProducts);
router.get('/pos/customers', posGetCustomers);
router.post('/pos/customers', posCreateCustomer);
router.post('/pos/orders', posPlaceOrder);
router.get('/pos/orders', posGetOrders);

// ─── System ──────────────────────────────────────────────────────────────────
router.get('/system/info', getSystemInfo);
router.post('/system/clean-database', cleanDatabase);
router.get('/system/ai-config', getAIconfig);
router.put('/system/ai-config', updateAIconfig);
router.get('/system/addons', getAddons);
router.post('/system/addons/toggle', toggleAddon);

export default router;

import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  createRazorpayOrder,
  verifyPayment,
  createGooglePayOrder,
  createCODOrder,
  handleWebhook,
  getPublicPaymentConfig,
} from '../controllers/payment.controller.js';
import { verifyToken, requireAuth } from '../middleware/auth.js';

const router = Router();

const checkoutLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many checkout requests. Please try again later.' },
});

// Public — no auth required
router.get('/config', getPublicPaymentConfig);

// Public webhook — NO auth, Razorpay signs the payload
router.post('/razorpay/webhook', handleWebhook);

// Authenticated routes
router.post('/razorpay/order', verifyToken, requireAuth, checkoutLimiter, createRazorpayOrder);
router.post('/razorpay/verify', verifyToken, requireAuth, checkoutLimiter, verifyPayment);
router.post('/google-pay/order', verifyToken, requireAuth, checkoutLimiter, createGooglePayOrder);
router.post('/cod', verifyToken, requireAuth, checkoutLimiter, createCODOrder);

export default router;

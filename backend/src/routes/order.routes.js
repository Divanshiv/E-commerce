import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  getOrders,
  getOrder,
  createOrder,
  verifyOrderPayment,
  getOrderTracking,
} from '../controllers/order.controller.js';
import { verifyToken, requireAuth } from '../middleware/auth.js';

const router = Router();

const checkoutLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many checkout requests. Please try again later.' },
});

router.get('/', verifyToken, requireAuth, getOrders);
router.get('/:id', verifyToken, requireAuth, getOrder);
router.get('/:id/tracking', verifyToken, requireAuth, getOrderTracking);

// Checkout: create order first, then verify/pay for that order.
router.post('/', verifyToken, requireAuth, checkoutLimiter, createOrder);
router.post('/:id/pay', verifyToken, requireAuth, checkoutLimiter, verifyOrderPayment);

export default router;

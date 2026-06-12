import { Router } from 'express';
import {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
} from '../controllers/orders.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { requireAdmin } from '../middlewares/roles.middleware';

const router = Router();

// Client routes (requires auth)
router.post('/', authMiddleware, createOrder as any);
router.get('/my-orders', authMiddleware, getMyOrders as any);

// Admin routes
router.get('/', authMiddleware, requireAdmin, getAllOrders as any);
router.put('/:id/status', authMiddleware, requireAdmin, updateOrderStatus as any);

export default router;

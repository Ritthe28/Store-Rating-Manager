import { Router } from 'express';
import { getDashboard } from '../controllers/ownerController.js';
import authMiddleware, { isOwner } from '../middleware/authMiddleware.js';

const router = Router();
router.use(authMiddleware, isOwner);
router.get('/dashboard', getDashboard);

export default router;

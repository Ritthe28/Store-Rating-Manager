import { Router } from 'express';
import { getStores, rateStore } from '../controllers/userController.js';
import authMiddleware, { isUser } from '../middleware/authMiddleware.js';

const router = Router();
router.use(authMiddleware, isUser);
router.get('/stores', getStores);
router.post('/rate', rateStore);

export default router;

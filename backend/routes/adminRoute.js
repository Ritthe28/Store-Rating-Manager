import { Router } from 'express';
import { addStore, addUser, getDashboard, getStores, getUserDetails, getUsers } from '../controllers/adminController.js';
import authMiddleware, { isAdmin } from '../middleware/authMiddleware.js';

const router = Router();
router.use(authMiddleware, isAdmin);
router.get('/dashboard', getDashboard);
router.post('/add-user', addUser);
router.post('/add-store', addStore);
router.get('/users', getUsers);
router.get('/users/:id', getUserDetails);
router.get('/stores', getStores);

export default router;

import { Router } from 'express';
import { protect, adminOnly } from '../middleware/auth.js';
import {
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
  toggleBlockUser,
  adminDeleteComment,
  getAllComments,
  getStats,
} from '../controllers/adminController.js';

const router = Router();

router.use(protect, adminOnly);

router.get('/stats', getStats);
router.get('/users', getAllUsers);
router.post('/users', createUser);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.post('/users/:id/block', toggleBlockUser);

router.get('/comments', getAllComments);
router.delete('/comments/:id', adminDeleteComment);

export default router;

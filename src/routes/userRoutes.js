import { Router } from 'express';
import { body } from 'express-validator';
import { getUserProfile, updateProfile, changePassword } from '../controllers/userController.js';
import { toggleFollow, checkFollow, getFollowing, getLikesStats } from '../controllers/followController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// Specific routes before /:id
router.get('/following', protect, getFollowing);
router.get('/stats/likes', protect, getLikesStats);

router.put(
  '/profile',
  protect,
  [
    body('username').optional().trim().isLength({ min: 3, max: 30 }).withMessage('Username must be 3-30 characters'),
    body('bio').optional().isLength({ max: 200 }).withMessage('Bio cannot exceed 200 characters'),
    body('avatar').optional().isURL().withMessage('Avatar must be a valid URL'),
  ],
  updateProfile
);

router.put('/password', protect, changePassword);

router.get('/:id', getUserProfile);
router.post('/:id/follow', protect, toggleFollow);
router.get('/:id/follow/check', protect, checkFollow);

export default router;

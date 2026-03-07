import { Router } from 'express';
import { body } from 'express-validator';
import {
  getComments,
  createComment,
  updateComment,
  deleteComment,
  toggleLike,
} from '../controllers/commentController.js';
import { protect } from '../middleware/auth.js';
import { commentLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.get('/:animeId', getComments);

router.post(
  '/:animeId',
  protect,
  commentLimiter,
  [
    body('content').trim().notEmpty().isLength({ max: 1000 }).withMessage('Comment must be 1-1000 characters'),
    body('parentId').optional({ nullable: true }).isMongoId().withMessage('Invalid parent comment ID'),
  ],
  createComment
);

router.put('/:id', protect, [body('content').trim().notEmpty().isLength({ max: 1000 })], updateComment);
router.delete('/:id', protect, deleteComment);
router.post('/:id/like', protect, toggleLike);

export default router;

import { Router } from 'express';
import { getFavorites, addFavorite, removeFavorite, checkFavorite } from '../controllers/favoriteController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/', getFavorites);
router.post('/', addFavorite);
router.delete('/:animeId', removeFavorite);
router.get('/check/:animeId', checkFavorite);

export default router;

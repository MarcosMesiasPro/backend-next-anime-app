import User from '../models/User.js';

export const getFavorites = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('favoriteAnimes');
    res.json({ success: true, favorites: user.favoriteAnimes });
  } catch (error) {
    next(error);
  }
};

export const addFavorite = async (req, res, next) => {
  try {
    const { animeId, title, coverImage, format, status, averageScore } = req.body;

    if (!animeId || !title) {
      return res.status(400).json({ success: false, message: 'animeId and title are required' });
    }

    const user = await User.findById(req.user._id);
    const alreadyExists = user.favoriteAnimes.some((fav) => fav.animeId === Number(animeId));

    if (alreadyExists) {
      return res.status(409).json({ success: false, message: 'Anime already in favorites' });
    }

    user.favoriteAnimes.push({ animeId: Number(animeId), title, coverImage, format, status, averageScore });
    await user.save();

    res.status(201).json({ success: true, favorites: user.favoriteAnimes });
  } catch (error) {
    next(error);
  }
};

export const removeFavorite = async (req, res, next) => {
  try {
    const { animeId } = req.params;

    const user = await User.findById(req.user._id);
    user.favoriteAnimes = user.favoriteAnimes.filter((fav) => fav.animeId !== Number(animeId));
    await user.save();

    res.json({ success: true, favorites: user.favoriteAnimes });
  } catch (error) {
    next(error);
  }
};

export const checkFavorite = async (req, res, next) => {
  try {
    const { animeId } = req.params;
    const user = await User.findById(req.user._id).select('favoriteAnimes');
    const isFavorite = user.favoriteAnimes.some((fav) => fav.animeId === Number(animeId));
    res.json({ success: true, isFavorite });
  } catch (error) {
    next(error);
  }
};

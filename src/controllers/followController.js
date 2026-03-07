import User from '../models/User.js';
import Comment from '../models/Comment.js';

export const toggleFollow = async (req, res, next) => {
  try {
    const targetId = req.params.id;
    const userId = req.user._id.toString();

    if (targetId === userId) {
      return res.status(400).json({ success: false, message: 'You cannot follow yourself' });
    }

    const target = await User.findById(targetId);
    if (!target) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const currentUser = await User.findById(userId);
    const isFollowing = currentUser.following.some((id) => id.toString() === targetId);

    if (isFollowing) {
      await User.findByIdAndUpdate(userId, { $pull: { following: targetId } });
      return res.json({ success: true, following: false });
    } else {
      await User.findByIdAndUpdate(userId, { $addToSet: { following: targetId } });
      return res.json({ success: true, following: true });
    }
  } catch (error) {
    next(error);
  }
};

export const checkFollow = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const isFollowing = user.following.some((id) => id.toString() === req.params.id);
    res.json({ success: true, following: isFollowing });
  } catch (error) {
    next(error);
  }
};

export const getFollowing = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('following', 'username avatar bio');
    res.json({ success: true, following: user.following });
  } catch (error) {
    next(error);
  }
};

export const getLikesStats = async (req, res, next) => {
  try {
    const likesGiven = await Comment.countDocuments({
      likes: req.user._id,
      isDeleted: false,
    });

    const result = await Comment.aggregate([
      { $match: { user: req.user._id, isDeleted: false } },
      { $project: { count: { $size: '$likes' } } },
      { $group: { _id: null, total: { $sum: '$count' } } },
    ]);
    const likesReceived = result[0]?.total || 0;

    res.json({ success: true, likesGiven, likesReceived });
  } catch (error) {
    next(error);
  }
};

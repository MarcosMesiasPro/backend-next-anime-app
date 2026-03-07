import Comment from '../models/Comment.js';
import { validationResult } from 'express-validator';

export const getComments = async (req, res, next) => {
  try {
    const { animeId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const [topLevel, total] = await Promise.all([
      Comment.find({ animeId: Number(animeId), isDeleted: false, parentId: null })
        .populate('user', 'username avatar')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Comment.countDocuments({ animeId: Number(animeId), isDeleted: false, parentId: null }),
    ]);

    const topLevelIds = topLevel.map((c) => c._id);
    const replies = await Comment.find({ parentId: { $in: topLevelIds }, isDeleted: false })
      .populate('user', 'username avatar')
      .sort({ createdAt: 1 });

    const repliesMap = {};
    replies.forEach((r) => {
      const key = r.parentId.toString();
      if (!repliesMap[key]) repliesMap[key] = [];
      repliesMap[key].push(r);
    });

    const comments = topLevel.map((c) => ({
      ...c.toJSON(),
      replies: repliesMap[c._id.toString()] || [],
    }));

    res.json({
      success: true,
      comments,
      pagination: { total, page, pages: Math.ceil(total / limit), limit },
    });
  } catch (error) {
    next(error);
  }
};

export const createComment = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }

    const { animeId } = req.params;
    const { content, parentId } = req.body;

    if (parentId) {
      const parent = await Comment.findOne({ _id: parentId, animeId: Number(animeId), isDeleted: false, parentId: null });
      if (!parent) {
        return res.status(404).json({ success: false, message: 'Parent comment not found' });
      }
    }

    const comment = await Comment.create({
      animeId: Number(animeId),
      user: req.user._id,
      content,
      parentId: parentId || null,
    });

    await comment.populate('user', 'username avatar');

    res.status(201).json({ success: true, comment });
  } catch (error) {
    next(error);
  }
};

export const updateComment = async (req, res, next) => {
  try {
    const { content } = req.body;
    const comment = await Comment.findOne({ _id: req.params.id, isDeleted: false });

    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    if (comment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this comment' });
    }

    comment.content = content;
    await comment.save();
    await comment.populate('user', 'username avatar');

    res.json({ success: true, comment });
  } catch (error) {
    next(error);
  }
};

export const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findOne({ _id: req.params.id, isDeleted: false });

    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    const isOwner = comment.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this comment' });
    }

    comment.isDeleted = true;
    await comment.save();

    res.json({ success: true, message: 'Comment deleted' });
  } catch (error) {
    next(error);
  }
};

export const toggleLike = async (req, res, next) => {
  try {
    const comment = await Comment.findOne({ _id: req.params.id, isDeleted: false });

    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    const userId = req.user._id;
    const liked = comment.likes.includes(userId);

    if (liked) {
      comment.likes.pull(userId);
    } else {
      comment.likes.push(userId);
    }

    await comment.save();

    res.json({ success: true, liked: !liked, likesCount: comment.likes.length });
  } catch (error) {
    next(error);
  }
};

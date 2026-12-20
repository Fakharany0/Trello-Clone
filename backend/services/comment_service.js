const mongoose = require("mongoose");
const Comment = require("../models/Comment");

const addComment = async (cardId, authorId, content) => {
  const comment = await Comment.create({
    cardId,
    authorId,
    content,
  });

  return comment;
};

const getComments = async (cardId, page) => {
  const limit = 10;
  const skip = (page - 1) * limit;

  const comments = await Comment.find({ cardId })
    .populate("authorId", "fullName username")
    .sort({ createdAt: -1, _id: -1 })
    .skip(skip)
    .limit(limit);

  const totalComments = await Comment.countDocuments({ cardId });

  return {
    comments,
    currentPage: page,
    totalPages: Math.ceil(totalComments / limit),
    totalComments,
  };
};

const updateComment = async (commentId, cardId, userId, content) => {
  if (!mongoose.isValidObjectId(commentId)) {
    const error = new Error("Comment not found");
    error.status = 404;
    throw error;
  }

  const comment = await Comment.findOne({ _id: commentId, cardId });

  if (!comment) {
    const error = new Error("Comment not found");
    error.status = 404;
    throw error;
  }

  if (!comment.authorId.equals(userId)) {
    const error = new Error("Only the comment author can edit it");
    error.status = 403;
    throw error;
  }

  comment.content = content;
  await comment.save();

  return comment.populate("authorId", "fullName username");
};

const deleteComment = async (commentId, cardId, userId, ownerId) => {
  if (!mongoose.isValidObjectId(commentId)) {
    const error = new Error("Comment not found");
    error.status = 404;
    throw error;
  }

  const comment = await Comment.findOne({ _id: commentId, cardId });

  if (!comment) {
    const error = new Error("Comment not found");
    error.status = 404;
    throw error;
  }

  const isAuthor = comment.authorId.equals(userId);
  const isOwner = ownerId.equals(userId);

  if (!isAuthor && !isOwner) {
    const error = new Error("You are not allowed to delete this comment");
    error.status = 403;
    throw error;
  }

  await comment.deleteOne();
};

module.exports = {
  addComment,
  getComments,
  updateComment,
  deleteComment,
};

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

module.exports = { addComment, getComments };
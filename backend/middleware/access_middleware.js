const mongoose = require('mongoose');
const Board = require('../models/Board');

const isBoardMember = async (req, res, next) => {
  try {
    const { boardId } = req.params;

    const board = mongoose.isValidObjectId(boardId) ? await Board.findById(boardId) : null;
    if (!board) {
      const error = new Error('Board not found');
      error.status = 404; // 404 Not Found
      return next(error);
    }

    const isMember = board.memberIds.some((id) => id.equals(req.user._id));
    if (!isMember) {
      const error = new Error('You are not a member of this board');
      error.status = 403; // 403 Forbidden
      return next(error);
    }

    req.board = board;
    next();
  } catch (err) {
    next(err);
  }
};

const isBoardOwner = (req, res, next) => {
  if (!req.board.ownerId.equals(req.user._id)) {
    const error = new Error('Only the board owner can do this');
    error.status = 403;
    return next(error);
  }
  next();
};

module.exports = { isBoardMember, isBoardOwner };
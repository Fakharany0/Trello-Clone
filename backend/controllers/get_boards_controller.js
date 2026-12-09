const Board = require('../models/Board');

const get_boards_controller = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const boards = await Board.find({ memberIds: userId })
      .sort({ createdAt: -1 })
      .lean();

    const owned = boards.filter((board) => board.ownerId.equals(userId));
    const collaborating = boards.filter((board) => !board.ownerId.equals(userId));

    res.status(200).json({ owned, collaborating });
  } catch (error) {
    next(error);
  }
};

module.exports = get_boards_controller;
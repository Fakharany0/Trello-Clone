const Board = require('../models/Board');

const get_board_controller = async (req, res, next) => {
  try {
    const board = await Board.findById(req.board._id)
      .populate('memberIds', 'fullName username email')
      .lean();

    res.status(200).json({ board });
  } catch (error) {
    next(error);
  }
};


module.exports = get_board_controller;
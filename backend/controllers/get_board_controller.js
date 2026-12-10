const { getBoardLists } = require("../services/list_service");

const get_board_controller = async (req, res, next) => {
  try {
    const board = req.board;
    await board.populate("memberIds", "fullName username");
    const lists = await getBoardLists(board._id);
    res.status(200).json({ board, lists });
  } catch (err) {
    next(err);
  }
};

module.exports = get_board_controller;

const get_board_controller = async (req, res, next) => {
  try {
    await req.board.populate('memberIds', 'fullName username');
    res.status(200).json({ board: req.board });
  } catch (err) {
    next(err);
  }
};

module.exports = get_board_controller;
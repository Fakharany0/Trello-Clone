const { emitBoardChange } = require("../socket");

const update_board_controller = async (req, res, next) => {
  try {
    const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
    if (!title) {
      return res.status(400).json({ msg: "Board title is required" });
    }
    if (title.length > 100) {
      return res.status(400).json({ msg: "Board title can't be more than 100 characters" });
    }

    req.board.title = title;
    await req.board.save();

    emitBoardChange(req, "board:updated");
    return res.status(200).json({ board: req.board });
  } catch (err) {
    next(err);
  }
};

module.exports = update_board_controller;
const { reorderLists } = require("../services/list_service");
const { emitBoardChange } = require("../socket");

const reorder_lists_controller = async (req, res, next) => {
  try {
    const boardId = req.board._id;
    const { listIds } = req.body;

    const lists = await reorderLists(boardId, listIds);

    if (!lists) {
      return res.status(404).json({ msg: "List not found" });
    }
    emitBoardChange(req, "lists:reordered");
    return res.status(200).json({ lists });
  } catch (err) {
    next(err);
  }
};

module.exports = reorder_lists_controller;

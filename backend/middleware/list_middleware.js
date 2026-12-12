const mongoose = require("mongoose");
const List = require("../models/List");

// our URL will contain only the list ID
// to use isBoardMember middleware, we neep boardId in the req.params
const getListBoard = async (req, res, next) => {
  try {
    const { listId } = req.params;

    if (!mongoose.isValidObjectId(listId))
      return res.status(404).json({ msg: "List not found" });

    const list = await List.findById(listId);

    if (!list) return res.status(404).json({ msg: "List not found" });

    req.params.boardId = list.boardId;

    next();
  } catch (err) {
    next(err);
  }
};

module.exports = getListBoard;

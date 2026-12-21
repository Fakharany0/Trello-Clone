const mongoose = require("mongoose");
const { moveCard } = require("../services/card_service");
const { emitBoardChange } = require("../socket");

const move_card_controller = async (req, res, next) => {
  try {
    const { boardId } = req.params;
    const { listId, position } = req.body;

    if (!mongoose.isValidObjectId(listId)) {
      return res.status(404).json({ msg: "List not found" });
    }

    const card = await moveCard(req.card, boardId, listId, position);

    if (!card) {
      return res.status(404).json({ msg: "List not found" });
    }

    emitBoardChange(req, "card:moved");
    return res.status(200).json({ card });
  } catch (err) {
    next(err);
  }
};

module.exports = move_card_controller;

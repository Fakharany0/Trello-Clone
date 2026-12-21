const Card = require("../models/Card");
const Comment = require("../models/Comment");
const { emitBoardChange } = require("../socket");

const delete_card_controller = async (req, res, next) => {
  try {
    const { cardId, boardId } = req.params;

    // Find the card and make sure it belongs to this board
    const card = await Card.findOne({
      _id: cardId,
      boardId,
    });

    if (!card) {
      return res.status(404).json({ msg: "Card not found" });
    }

    // Delete all comments belonging to this card
    await Comment.deleteMany({ cardId: card._id });

    // Delete the card
    await Card.findByIdAndDelete(card._id);
    
    emitBoardChange(req, "card:deleted");
    return res.status(200).json({ msg: "Card deleted successfully" });
  } catch (err) {
    next(err);
  }
};

module.exports = delete_card_controller;
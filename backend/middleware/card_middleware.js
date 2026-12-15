const mongoose = require("mongoose");
const Card = require("../models/Card");

const getCard = async (req, res, next) => {
  try {
    const { boardId, cardId } = req.params;

    if (
      !mongoose.isValidObjectId(cardId)
    ) {
      return res.status(404).json({ msg: "Card not found" });
    }

    const card = await Card.findOne({ _id: cardId, boardId });

    if (!card) {
      return res.status(404).json({ msg: "Card not found" });
    }

    req.card = card;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = getCard;
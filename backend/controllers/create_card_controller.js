//Connects the request to the service and sends the response

const { createCard } = require("../services/card_service");
const { emitBoardChange } = require("../socket");

const create_card_controller = async (req, res, next) => {
  try {
    const { listId } = req.params;
    const { title } = req.body;
    const userId = req.user._id;

    const card = await createCard(listId, title, userId);

    if (!card) {
      return res.status(404).json({ msg: "List not found" });
    }
    emitBoardChange(req, "card:created");
    return res.status(201).json({ card });
  } catch (err) {
    next(err);
  }
};

module.exports = create_card_controller;
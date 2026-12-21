const { emitBoardChange } = require("../socket");

const update_card_controller = async (req, res, next) => {
  try {
    const { title, description, labels, dueDate, isCompleted } = req.body;

    if (title !== undefined) {
      req.card.title = title;
    }

    if (description !== undefined) {
      req.card.description = description;
    }

    if (labels !== undefined) {
      req.card.labels = labels;
    }

    if (dueDate !== undefined) {
      req.card.dueDate = dueDate === "" ? null : dueDate;
    }

    if (isCompleted !== undefined) {
      req.card.isCompleted = isCompleted;
    }

    await req.card.save();
    
    emitBoardChange(req, "card:updated");
    return res.status(200).json({ card: req.card });
  } catch (err) {
    next(err);
  }
};

module.exports = update_card_controller;
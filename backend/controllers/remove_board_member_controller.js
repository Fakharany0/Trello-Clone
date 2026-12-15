const mongoose = require("mongoose");
const Board = require("../models/Board");
const Card = require("../models/Card");

const removeBoardMemberController = async (req, res, next) => {
  try {
    const { userId } = req.params;
    if (!mongoose.isValidObjectId(userId)) {
      const error = new Error("Board member not found");
      error.status = 404;
      return next(error);
    }

    if (req.user._id.equals(userId)) {
      const error = new Error("The board owner cannot remove themselves");
      error.status = 400;
      return next(error);
    }

    const update = await Board.updateOne(
      { _id: req.board._id, memberIds: userId },
      { $pull: { memberIds: userId } }
    );
    if (update.matchedCount === 0) {
      const error = new Error("User is not a member of this board");
      error.status = 404;
      return next(error);
    }

    const cards = await Card.updateMany(
      { boardId: req.board._id },
      { $pull: { assignedUserIds: userId } }
    );

    return res.status(200).json({
      removedUserId: userId,
      cardsUnassigned: cards.modifiedCount,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = removeBoardMemberController;

const Board = require("../models/Board");
const Invitation = require("../models/Invitation");
const { emitBoardChange } = require("../socket");

const acceptInvitationController = async (req, res, next) => {
  try {
    const board = await Board.findById(req.invitation.boardId);
    if (!board) {
      const error = new Error("Board not found");
      error.status = 404;
      return next(error);
    }

    const invitation = await Invitation.findOneAndUpdate(
      {
        _id: req.invitation._id,
        invitedUserId: req.user._id,
        status: "pending",
      },
      { $set: { status: "accepted" } },
      { new: true }
    );

    if (!invitation) {
      const error = new Error("Invitation is no longer pending");
      error.status = 400;
      return next(error);
    }

    try {
      const membershipUpdate = await Board.updateOne(
        { _id: board._id },
        { $addToSet: { memberIds: req.user._id } }
      );
      if (membershipUpdate.matchedCount === 0) {
        await Invitation.updateOne(
          { _id: invitation._id, status: "accepted" },
          { $set: { status: "pending" } }
        );
        const error = new Error("Board not found");
        error.status = 404;
        return next(error);
      }
    } catch (err) {
      await Invitation.updateOne(
        { _id: invitation._id, status: "accepted" },
        { $set: { status: "pending" } }
      );
      throw err;
    }

    emitBoardChange(req, "member:added");
    return res.status(200).json({ invitation });
  } catch (err) {
    return next(err);
  }
};

module.exports = acceptInvitationController;

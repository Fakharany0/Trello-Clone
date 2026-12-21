const mongoose = require("mongoose");
const Invitation = require("../models/Invitation");
const { emitBoardChange } = require("../socket");

const cancelBoardInvitationController = async (req, res, next) => {
  try {
    const { invitationId } = req.params;
    if (!mongoose.isValidObjectId(invitationId)) {
      const error = new Error("Invitation not found");
      error.status = 404;
      return next(error);
    }

    const filter = { _id: invitationId, boardId: req.board._id };
    const existingInvitation = await Invitation.findOne(filter);
    if (!existingInvitation) {
      const error = new Error("Invitation not found for this board");
      error.status = 404;
      return next(error);
    }

    if (existingInvitation.status !== "pending") {
      const error = new Error("Invitation is no longer pending");
      error.status = 400;
      return next(error);
    }

    const invitation = await Invitation.findOneAndUpdate(
      { ...filter, status: "pending" },
      { $set: { status: "cancelled" } },
      { new: true }
    );

    if (!invitation) {
      const error = new Error("Invitation is no longer pending");
      error.status = 400;
      return next(error);
    }

    emitBoardChange(req, "invitations:changed");
    return res.status(200).json({ invitation });
  } catch (err) {
    return next(err);
  }
};

module.exports = cancelBoardInvitationController;

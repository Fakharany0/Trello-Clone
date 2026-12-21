const Invitation = require("../models/Invitation");
const { emitBoardChange } = require("../socket");

const rejectInvitationController = async (req, res, next) => {
  try {
    const invitation = await Invitation.findOneAndUpdate(
      {
        _id: req.invitation._id,
        invitedUserId: req.user._id,
        status: "pending",
      },
      { $set: { status: "rejected" } },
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

module.exports = rejectInvitationController;

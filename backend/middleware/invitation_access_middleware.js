const mongoose = require("mongoose");
const Invitation = require("../models/Invitation");

const isPendingInvitationRecipient = async (req, res, next) => {
  try {
    const { invitationId } = req.params;
    const invitation = mongoose.isValidObjectId(invitationId)
      ? await Invitation.findById(invitationId)
      : null;

    if (!invitation) {
      const error = new Error("Invitation not found");
      error.status = 404;
      return next(error);
    }

    if (!invitation.invitedUserId.equals(req.user._id)) {
      const error = new Error("This invitation is not yours");
      error.status = 403;
      return next(error);
    }

    if (invitation.status !== "pending") {
      const error = new Error("Invitation is no longer pending");
      error.status = 400;
      return next(error);
    }

    req.invitation = invitation;
    return next();
  } catch (err) {
    return next(err);
  }
};

module.exports = isPendingInvitationRecipient;

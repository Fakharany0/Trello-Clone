const Invitation = require("../models/Invitation");
const User = require("../models/User");
const { emitBoardChange } = require("../socket");

const createInvitationController = async (req, res, next) => {
  try {
    const invitedUser = await User.findOne({ email: req.invitedEmail });

    if (!invitedUser) {
      const error = new Error("No account exists with that email");
      error.status = 404;
      return next(error);
    }

    if (invitedUser._id.equals(req.user._id)) {
      const error = new Error("You cannot invite yourself");
      error.status = 409;
      return next(error);
    }

    if (req.board.memberIds.some((id) => id.equals(invitedUser._id))) {
      const error = new Error("User is already a member of this board");
      error.status = 409;
      return next(error);
    }

    const pendingInvitation = await Invitation.exists({
      boardId: req.board._id,
      invitedUserId: invitedUser._id,
      status: "pending",
    });

    if (pendingInvitation) {
      const error = new Error("A pending invitation already exists");
      error.status = 409;
      return next(error);
    }

    const invitation = await Invitation.create({
      boardId: req.board._id,
      invitedUserId: invitedUser._id,
      invitedBy: req.user._id,
    });
    
    emitBoardChange(req, "invitations:changed");
    return res.status(201).json({ invitation });
  } catch (err) {
    if (err.code === 11000) {
      const error = new Error("A pending invitation already exists");
      error.status = 409;
      return next(error);
    }

    next(err);
  }
};

module.exports = createInvitationController;

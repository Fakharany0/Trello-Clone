const express = require("express");
const authMiddleware = require("../middleware/auth_middleware");
const isPendingInvitationRecipient = require("../middleware/invitation_access_middleware");
const getMyInvitationsController = require("../controllers/get_my_invitations_controller");
const acceptInvitationController = require("../controllers/accept_invitation_controller");
const rejectInvitationController = require("../controllers/reject_invitation_controller");

const invitationRouter = express.Router();

invitationRouter.get("/", authMiddleware, getMyInvitationsController);
invitationRouter.post(
  "/:invitationId/accept",
  authMiddleware,
  isPendingInvitationRecipient,
  acceptInvitationController
);
invitationRouter.post(
  "/:invitationId/reject",
  authMiddleware,
  isPendingInvitationRecipient,
  rejectInvitationController
);

module.exports = invitationRouter;

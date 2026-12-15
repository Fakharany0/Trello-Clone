const Invitation = require("../models/Invitation");

const getBoardInvitationsController = async (req, res, next) => {
  try {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);

    if (
      !Number.isSafeInteger(page) ||
      page < 1 ||
      !Number.isSafeInteger(limit) ||
      limit < 1 ||
      limit > 100 ||
      !Number.isSafeInteger((page - 1) * limit)
    ) {
      const error = new Error("Page must be positive and limit must be between 1 and 100");
      error.status = 400;
      return next(error);
    }

    const filter = { boardId: req.board._id, status: "pending" };
    const [invitations, total] = await Promise.all([
      Invitation.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate("invitedUserId", "fullName username email")
        .populate("invitedBy", "fullName username email")
        .lean(),
      Invitation.countDocuments(filter),
    ]);

    return res.status(200).json({
      invitations,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = getBoardInvitationsController;

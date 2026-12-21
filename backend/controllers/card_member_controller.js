const Card = require("../models/Card");
const { emitBoardChange } = require("../socket");

const card_member_controller = async (req, res, next) => {
  try {
    const { userId } = req.params;

    // Check if the selected user is a member of this board
    let memberId;

    for (const id of req.board.memberIds) {
        if (id.equals(userId)) {
            memberId = id;
            break;
        }
    }

    if (!memberId) {
      return res.status(400).json({
        msg: "User is not a member of this board",
      });
    }

    // Assign or unassign the member based on the request method
    let update;
    if (req.method === "PUT") {
        update = { $addToSet: { assignedUserIds: memberId } };
    } else if (req.method === "DELETE") {
        update = { $pull: { assignedUserIds: memberId } };
    } else {
        return res.status(405).json({ msg: "Method not allowed" });
    }
    // Update the card and return its assigned members
    const card = await Card.findOneAndUpdate(
      { _id: req.card._id, boardId: req.board._id },
      update,
      { new: true }
    ).populate("assignedUserIds", "fullName username email");

    if (!card) {
      return res.status(404).json({ msg: "Card not found" });
    }

    emitBoardChange(req, "card:members");
    return res.status(200).json({
      card: {
        ...card.toObject({ depopulate: true }),
        assignedMembers: card.assignedUserIds,
      },
    });

  } catch (err) {
    next(err);
  }
};

module.exports = card_member_controller;
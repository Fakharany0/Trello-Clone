
const get_card_details_controller = async (req, res, next) => {
  try {
    const card = await req.card.populate([
      {
        path: "assignedUserIds",
        select: "fullName username",
      },
      {
        path: "createdBy",
        select: "fullName username",
      },
    ]);

    res.status(200).json({
      card: {
        _id: card._id,
        title: card.title,
        description: card.description,
        labels: card.labels,
        dueDate: card.dueDate,
        isCompleted: card.isCompleted,
        assignedMembers: card.assignedUserIds.map((user) => ({
          _id: user._id,
          fullName: user.fullName,
          username: user.username,
        })),
        createdBy: {
          _id: card.createdBy._id,
          fullName: card.createdBy.fullName,
          username: card.createdBy.username,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = get_card_details_controller;

const List = require("../models/List");
const Card = require("../models/Card");
const Comment = require("../models/Comment");
const { buildCardFilter } = require("../services/card_filter_service");

module.exports = async function get_board_content_controller(req, res, next) {
  try {
    const boardId = req.board._id;

    const lists = await List.find({ boardId })
      .select("title position")
      .sort({ position: 1 })
      .lean();

    const filter = buildCardFilter(boardId, req.query, req.user._id);
    const cards = await Card.find(filter)
      .select("listId title position labels dueDate isCompleted assignedUserIds")
      .sort({ position: 1, _id: 1 })
      .lean();

    const counts = await Comment.aggregate([
      { $match: { cardId: { $in: cards.map((card) => card._id) } } },
      { $group: { _id: "$cardId", total: { $sum: 1 } } },
    ]);

    const countByCard = new Map(counts.map((c) => [String(c._id), c.total]));
    const listById = new Map();

    for (const list of lists) {
      list.cards = [];
      listById.set(String(list._id), list);
    }

    for (const { listId, ...card } of cards) {
      const list = listById.get(String(listId));
      if (!list) continue;

      card.labels ??= [];
      card.dueDate ??= null;
      card.isCompleted ??= false;
      card.assignedUserIds ??= [];
      card.commentCount = countByCard.get(String(card._id)) ?? 0;
      list.cards.push(card);
    }

    res.json({ lists, matchCount: cards.length });
  } catch (error) {
    next(error);
  }
};

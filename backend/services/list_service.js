const List = require("../models/List");
const Card = require("../models/Card");
const Comment = require("../models/Comment");

const getBoardLists = async (boardId) => {
  const lists = await List.find({ boardId }).sort({ position: 1 });

  return lists;
};

const createList = async (boardId, title) => {
  const lastList = await List.findOne({ boardId }).sort({ position: -1 });

  const position = lastList ? lastList.position + 1 : 0;

  const list = await List.create({
    boardId,
    title,
    position,
  });

  return list;
};

const renameList = async (listId, title) => {
  const list = await List.findByIdAndUpdate(listId, { title }, { new: true });
  return list;
};

const deleteList = async (listId) => {
  return List.db.transaction(async (session) => {
    // transaction groups multiple database operations together by the session
    // All operations will be done or nothing
    const list = await List.findByIdAndDelete(listId, { session });

    if (!list) return null;
    // { listId: listId } equivalent to { listId } because they have the same name (Object Property Shorthand)
    const cardIds = await Card.distinct("_id", { listId }).session(session); // distinct returns array of IDs directly instead of objects
    await Comment.deleteMany({ cardId: { $in: cardIds } }, { session });
    await Card.deleteMany({ listId }, { session });

    return list;
  });
};

module.exports = {
  getBoardLists,
  createList,
  renameList,
  deleteList,
};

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

const reorderLists = async (boardId, listIds) => {
  const boardLists = await List.find({ boardId })
    .select("_id position")
    .sort({ position: 1 })
    .lean();
  const listById = new Map(
    boardLists.map((list) => [String(list._id), list]),
  );

  if (listIds.some((listId) => !listById.has(String(listId)))) {
    return null;
  }

  const maxPosition = boardLists.reduce(
    (max, list) => Math.max(max, list.position),
    -1,
  );
  const submittedIds = new Set(listIds.map(String));
  const orderedLists = [
    ...listIds.map((listId) => listById.get(String(listId))),
    ...boardLists.filter((list) => !submittedIds.has(String(list._id))),
  ];

  const temporaryUpdates = orderedLists.map((list, index) => ({
    updateOne: {
      filter: { _id: list._id, boardId },
      update: { $set: { position: maxPosition + index + 1 } },
    },
  }));

  await List.bulkWrite(temporaryUpdates);

  const finalUpdates = orderedLists.map((list, position) => ({
    updateOne: {
      filter: { _id: list._id, boardId },
      update: { $set: { position } },
    },
  }));

  await List.bulkWrite(finalUpdates);

  return List.find({ boardId }).sort({ position: 1 }).lean();
};

module.exports = {
  getBoardLists,
  createList,
  renameList,
  deleteList,
  reorderLists,
};

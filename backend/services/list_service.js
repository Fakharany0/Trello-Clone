const List = require("../models/List");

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

module.exports = {
  getBoardLists,
  createList,
};

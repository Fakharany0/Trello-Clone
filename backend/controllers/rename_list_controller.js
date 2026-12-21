const { renameList } = require("../services/list_service");
const { emitBoardChange } = require("../socket");

const rename_list_controller = async (req, res, next) => {
  try {
    const { listId } = req.params;
    const { title } = req.body;
    const list = await renameList(listId, title);

    if (!list) return res.status(404).json({ msg: "List not found" });
    emitBoardChange(req, "list:renamed");
    
    return res.status(200).json({ list });
  } catch (err) {
    next(err);
  }
};

module.exports = rename_list_controller;

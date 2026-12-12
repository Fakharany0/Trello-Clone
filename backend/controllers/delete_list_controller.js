const { deleteList } = require("../services/list_service");

const delete_list_controller = async (req, res, next) => {
  try {
    const { listId } = req.params;
    const list = await deleteList(listId);
    if (!list) return res.status(404).json({ msg: "List not found" });
    return res.status(200).json({ msg: "List deleted successfully" });
  } catch (err) {
    next(err);
  }
};

module.exports = delete_list_controller;

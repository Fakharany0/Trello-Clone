const Board = require("../models/Board"); 

const board_controller = async (req, res, next) => {
  try {
    const title = req.body.title?.trim();
    if (!title) {
      return res.status(400).json({ msg: "Board title is required" });
      }

    const ownerId = req.user._id;
    const board = await Board.create({
      title,
      ownerId,
      memberIds: [ownerId],
    });

    return res.status(201).json({ board });
  } catch (err) {
    next(err);
  }
};

module.exports = board_controller;
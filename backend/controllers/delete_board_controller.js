const List = require('../models/List');
const Card = require('../models/Card');
const Comment = require('../models/Comment');
const Invitation = require('../models/Invitation');

const delete_board_controller = async (req, res, next) => {
  try {
    const boardId = req.board._id;

    await req.board.db.transaction(async (session) => {
      const cardIds = await Card.distinct('_id', { boardId }).session(session);
      await Comment.deleteMany({ cardId: { $in: cardIds } }, { session });
      await Card.deleteMany({ boardId }, { session });
      await List.deleteMany({ boardId }, { session });
      await Invitation.deleteMany({ boardId }, { session });
      await req.board.deleteOne({ session });
    });

    return res.status(200).json({ msg: 'Board deleted successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = delete_board_controller;
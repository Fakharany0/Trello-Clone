const { emitBoardChange } = require("../socket");

const {
  addComment,
  getComments,
  updateComment,
  deleteComment,
} = require("../services/comment_service");

const add_comment_controller = async (req, res, next) => {
  try {
    const { cardId } = req.params;
    const authorId = req.user._id;
    const { content } = req.body;

    const comment = await addComment(cardId, authorId, content);

    emitBoardChange(req, "comment:created");
    return res.status(201).json({ comment });
  } catch (err) {
    next(err);
  }
};

const get_comments_controller = async (req, res, next) => {
  try {
    const { cardId } = req.params;
    const page = Number(req.query.page) || 1;

    const result = await getComments(cardId, page);

    return res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

const update_comment_controller = async (req, res, next) => {
  try {
    const { commentId } = req.params;
    const { content } = req.body;

    const comment = await updateComment(
      commentId,
      req.card._id,
      req.user._id,
      content
    );

    emitBoardChange(req, "comment:updated");
    return res.status(200).json({ comment });
  } catch (err) {
    next(err);
  }
};

const delete_comment_controller = async (req, res, next) => {
  try {
    const { commentId } = req.params;

    await deleteComment(
      commentId,
      req.card._id,
      req.user._id,
      req.board.ownerId
    );

    emitBoardChange(req, "comment:deleted");
    return res.status(200).json({ msg: "Comment deleted successfully" });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  add_comment_controller,
  get_comments_controller,
  update_comment_controller,
  delete_comment_controller,
};

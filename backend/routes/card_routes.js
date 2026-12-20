//Defines the API endpoint and connects the required middleware

const express = require("express");
const card_router = express.Router();

const auth_middleware = require("../middleware/auth_middleware");
const getListBoard = require("../middleware/list_middleware");
const { isBoardMember } = require("../middleware/access_middleware");

const validateCreateCard = require("../validators/validate_create_card");
const create_card_controller = require("../controllers/create_card_controller");
const delete_card_controller = require("../controllers/delete_card_controller");
const move_card_controller = require("../controllers/move_card_controller");
const validateMoveCard = require("../validators/validate_move_card");

const validateComment = require("../validators/validate_comment");
const getCard = require("../middleware/card_middleware");
const get_card_details_controller = require("../controllers/get_card_details_controller");
const validateUpdateCard = require("../validators/validate_update_card");
const update_card_controller = require("../controllers/update_card_controller");
const summarize_comments_controller = require("../controllers/ai_controller");

const {
  add_comment_controller,
  get_comments_controller,
  update_comment_controller,
  delete_comment_controller,
} = require("../controllers/comment_controller");

// Create a card inside a list
card_router.post(
  "/:listId/cards",
  auth_middleware,
  getListBoard,
  isBoardMember,
  validateCreateCard,
  create_card_controller
);

// Delete a card
card_router.delete(
  "/:boardId/cards/:cardId",
  auth_middleware,
  isBoardMember,
  delete_card_controller
);

// Move a card within a list or between lists
card_router.patch(
  "/:boardId/cards/:cardId/move",
  auth_middleware,
  isBoardMember,
  getCard,
  validateMoveCard,
  move_card_controller
);

// Get card details
card_router.get(
  "/:boardId/cards/:cardId",
  auth_middleware,
  isBoardMember,
  getCard,
  get_card_details_controller
);

// Update a card
card_router.patch(
  "/:boardId/cards/:cardId",
  auth_middleware,
  isBoardMember,
  getCard,
  validateUpdateCard,
  update_card_controller
);


// Add a comment to a card
card_router.post(
  "/:listId/cards/:cardId/comments",
  auth_middleware,
  getListBoard,
  isBoardMember,
  getCard,
  validateComment,
  add_comment_controller
);

// Get a card's comments
card_router.get(
  "/:listId/cards/:cardId/comments",
  auth_middleware,
  getListBoard,
  isBoardMember,
  getCard,
  get_comments_controller
);

// Update a comment
card_router.patch(
  "/:listId/cards/:cardId/comments/:commentId",
  auth_middleware,
  getListBoard,
  isBoardMember,
  getCard,
  validateComment,
  update_comment_controller
);

// Delete a comment
card_router.delete(
  "/:listId/cards/:cardId/comments/:commentId",
  auth_middleware,
  getListBoard,
  isBoardMember,
  getCard,
  delete_comment_controller
);

// Generate an AI summary of a card's comments
card_router.post(
  "/:listId/cards/:cardId/summarize",
  auth_middleware,
  getListBoard,
  isBoardMember,
  getCard,
  summarize_comments_controller
);

module.exports = card_router;
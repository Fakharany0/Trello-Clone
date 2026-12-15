//Defines the API endpoint and connects the required middleware

const express = require("express");
const card_router = express.Router();

const auth_middleware = require("../middleware/auth_middleware");
const getListBoard = require("../middleware/list_middleware");
const { isBoardMember } = require("../middleware/access_middleware");

const validateCreateCard = require("../validators/validate_create_card");
const create_card_controller = require("../controllers/create_card_controller");
const delete_card_controller = require("../controllers/delete_card_controller");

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

module.exports = card_router;
const express = require("express");
const list_router = express.Router();

const auth_middleware = require("../middleware/auth_middleware");
const getListBoard = require("../middleware/list_middleware");
const { isBoardMember } = require("../middleware/access_middleware");
const validateCreateList = require("../validators/validate_create_list");
const rename_list_controller = require("../controllers/rename_list_controller");
const delete_list_controller = require("../controllers/delete_list_controller");

// Rename list     (new title is in the body)
list_router.patch(
  "/:listId",
  auth_middleware,
  getListBoard,
  isBoardMember,
  validateCreateList,
  rename_list_controller,
);

// Delete list
list_router.delete(
  "/:listId",
  auth_middleware,
  getListBoard,
  isBoardMember,
  delete_list_controller,
);

module.exports = list_router;

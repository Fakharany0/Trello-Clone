const express = require('express'); 
const board_router = express.Router();
const create_board_controller = require('../controllers/create_board_controller');
const get_boards_controller = require('../controllers/get_boards_controller');
const update_board_controller = require('../controllers/update_board_controller');
const delete_board_controller = require('../controllers/delete_board_controller');
const create_list_controller = require('../controllers/create_list_controller');
const auth_middleware = require('../middleware/auth_middleware');
const get_board_controller = require('../controllers/get_board_controller');
const { isBoardMember, isBoardOwner } = require('../middleware/access_middleware');
const validateCreateList = require("../validators/validate_create_list");
board_router.get('/:boardId', auth_middleware, isBoardMember, get_board_controller);
board_router.post('/', auth_middleware, create_board_controller); 
board_router.get('/', auth_middleware, get_boards_controller); 
board_router.post(
    "/:boardId/lists",
    auth_middleware,
    isBoardMember,
    validateCreateList,
    create_list_controller
);
board_router.put('/:boardId', auth_middleware, isBoardMember, update_board_controller);
board_router.delete('/:boardId', auth_middleware, isBoardMember, isBoardOwner, delete_board_controller);
module.exports = board_router; 

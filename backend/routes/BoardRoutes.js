const express = require('express'); 
const board_router = express.Router();
const create_board_controller = require('../controllers/create_board_controller');
const get_boards_controller = require('../controllers/get_boards_controller');
const auth_middleware = require('../middleware/auth_middleware');
board_router.post('/', auth_middleware, create_board_controller); 
board_router.get('/', auth_middleware, get_boards_controller); 
module.exports = board_router; 

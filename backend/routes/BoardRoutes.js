const express = require('express'); 
const app = express(); 
const board_router = express.Router();
const board_controller = require('../controllers/board_controller');
const auth_middleware = require('../middleware/auth_middleware');
board_router.post('/', auth_middleware, board_controller); 
module.exports = board_router; 

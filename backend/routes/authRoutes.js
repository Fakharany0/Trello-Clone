const express = require('express'); 
const app = express(); 
const signup_router = express.Router(); 
const validate_signup = require('../validators/validate_signup');
const signup_middleware = require('../middleware/signup_middleware');
const signup_controller = require('../controllers/signup_controller');
signup_router.post('/signup', validate_signup, signup_middleware, signup_controller);
module.exports = signup_router; 
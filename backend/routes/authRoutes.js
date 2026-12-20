const express = require('express');
const auth_router = express.Router();
const signup_middleware = require('../middleware/signup_middleware');
const auth_middleware = require('../middleware/auth_middleware');
const signup_controller = require('../controllers/signup_controller');
const login_controller = require('../controllers/login_controller');
const me_controller = require('../controllers/me_controller');
const update_profile_controller = require('../controllers/update_profile_controller');
const change_password_controller = require('../controllers/change_password_controller');
const validate_login = require('../validators/validate_login');
const validate_sign_up = require('../validators/validate_sign_up');
const validate_update_profile = require('../validators/validate_update_profile');
const validate_change_password = require('../validators/validate_change_password');

auth_router.post('/signup', validate_sign_up, signup_middleware, signup_controller);
auth_router.post('/login', validate_login, login_controller);
auth_router.get('/me', auth_middleware, me_controller);
auth_router.patch('/me', auth_middleware, validate_update_profile, update_profile_controller);
auth_router.patch('/me/password', auth_middleware, validate_change_password, change_password_controller);

module.exports = auth_router;
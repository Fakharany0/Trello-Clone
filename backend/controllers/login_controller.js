const bcrypt = require('bcryptjs');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

const login_controller = async (req, res, next) => {
  try {
    const email = req.body.email.trim().toLowerCase();
    const { password } = req.body;

    const existant_user = await User.findOne({ email }).select('+passwordHash');
    if (!existant_user) {
      const error = new Error('User not found. Enter a valid email or sign up for a new account.');
      error.status = 404;
      return next(error);
    }

    const correct_password = await bcrypt.compare(password, existant_user.passwordHash);
    if (!correct_password) {
      const error = new Error('Incorrect password. Please try again.');
      error.status = 401;
      return next(error);
    }

    const token = jwt.sign(
      { id: existant_user._id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: existant_user._id,
        username: existant_user.username,
        email: existant_user.email,
        fullName: existant_user.fullName,
        createdAt: existant_user.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = login_controller;
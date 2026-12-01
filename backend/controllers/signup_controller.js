const User = require('../models/User');

const signup_controller = async (req, res, next) => {
  try {
    const email = req.body.email.trim().toLowerCase();
    const { passwordHash } = req.body;

    const existant_user = await User.findOne({ email });
    if (existant_user) {
      const error = new Error('User already exists');
      error.status = 400;
      return next(error);
    }

    const new_user = await User.create({
      email,
      passwordHash,
      fullName: '',
      createdAt: Date.now(),
    });

    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: new_user._id,
        email: new_user.email,
        fullName: new_user.fullName,
        createdAt: new_user.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = signup_controller;
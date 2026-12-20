const User = require('../models/User');

const update_profile_controller = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { fullName: req.body.fullName.trim(), username: req.body.username.trim() },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    if (err.code === 11000) {
      const error = new Error('Username already in use');
      error.status = 409;
      return next(error);
    }
    next(err);
  }
};

module.exports = update_profile_controller;
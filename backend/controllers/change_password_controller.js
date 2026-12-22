const bcrypt = require('bcryptjs');
const User = require('../models/User');

const change_password_controller = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+passwordHash');

    if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
      const error = new Error('Current password is incorrect');
      error.status = 400; 
      return next(error);
    }

    if(currentPassword === newPassword) {
      const error = new Error('New password must be different from the current password');
      error.status = 400; 
      return next(error);
    }

    user.passwordHash = await bcrypt.hash(newPassword, await bcrypt.genSalt(10));
    await user.save();

    res.status(200).json({ message: 'Password changed successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = change_password_controller;
const validate_change_password = (req, res, next) => {
  const { currentPassword, newPassword } = req.body || {};

  if (typeof currentPassword !== 'string' || typeof newPassword !== 'string') {
    const error = new Error('Current and new password are required');
    error.status = 400;
    return next(error);
  }
  if (newPassword.trim().length < 8) {
    const error = new Error('Password must be at least 8 characters');
    error.status = 400;
    return next(error);
  }
  next();
};

module.exports = validate_change_password;
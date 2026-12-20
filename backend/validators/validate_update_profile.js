const validate_update_profile = (req, res, next) => {
  const { fullName, username } = req.body || {};

  if (typeof fullName !== 'string' || fullName.trim().length < 2) {
    const error = new Error('Full name must be a string with at least 2 characters');
    error.status = 400;
    return next(error);
  }
  if (typeof username !== 'string' || username.trim().length < 2) {
    const error = new Error('Username must be a string with at least 2 characters');
    error.status = 400;
    return next(error);
  }
  next();
};

module.exports = validate_update_profile;
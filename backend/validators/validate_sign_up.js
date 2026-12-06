const validateSignup = (req, res, next) => {
  const { username, fullName, email, password } = req.body || {};
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!email || !password) {
    const error = new Error('Email and password are required');
    error.status = 400;
    return next(error);
  }

  if (typeof email !== 'string' || typeof password !== 'string') {
    const error = new Error('Email and password must be strings');
    error.status = 400;
    return next(error);
  }

  if (!emailRegex.test(email.trim())) {
    const error = new Error('Invalid email format');
    error.status = 400;
    return next(error);
  }

  if (password.trim().length < 8) {
    const error = new Error('Password must be at least 8 characters');
    error.status = 400;
    return next(error);
  }
  if (typeof username !== 'string' || username.trim().length < 2) {
    const error = new Error('Username must be a string with at least 2 characters');
    error.status = 400;
    return next(error);
  }
  if (typeof fullName !== 'string' || fullName.trim().length < 2) {
    const error = new Error('Full name must be a string with at least 2 characters');
    error.status = 400;
    return next(error);
  }
  next();
};
module.exports = validateSignup;
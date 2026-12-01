const validate_signup = (req, res, next) => {
  const { email, password } = req.body;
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

  if (password.length < 6) {
    const error = new Error('Password must be at least 6 characters');
    error.status = 400;
    return next(error);
  }

  next();
};

module.exports = validate_signup;
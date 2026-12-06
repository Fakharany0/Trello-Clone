const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth_middleware = async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');

    if (scheme !== 'Bearer' || !token) {
      const error = new Error('Authentication required');
      error.status = 401;
      return next(error);
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      const error = new Error('User no longer exists');
      error.status = 401;
      return next(error);
    }

    req.user = user;
    next();
  } catch (err) {
    const error = new Error('Invalid or expired token');
    error.status = 401;
    next(error);
  }
};

module.exports = auth_middleware;
const bcrypt = require('bcryptjs');
const signup_middleware = async (req, res, next) => {
const {password} = req.body;
const salt = await bcrypt.genSalt(10);
const passwordHash = await bcrypt.hash(password, salt);
req.body.passwordHash = passwordHash;
next();

} 
module.exports = signup_middleware;
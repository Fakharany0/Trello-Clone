const User = require("../models/User");
const generateUniqueUsername = async (baseUsername) => {
  let candidate = baseUsername;

  for (let attempt = 0; attempt < 5; attempt++) {
    const isTaken = await User.exists({ username: candidate });
    if (!isTaken) return candidate;
    candidate = `${baseUsername.slice(0, 25)}${Math.floor(1000 + Math.random() * 9000)}`;
  }

  const error = new Error("Could not generate a unique username, try another one");
  error.status = 409;
  throw error;
};
module.exports = generateUniqueUsername;
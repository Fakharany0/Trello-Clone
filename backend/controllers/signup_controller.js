const User = require("../models/User");
const generateUniqueUsername = require("../Utils/generateUniqueUsername");

const signupController = async (req, res, next) => {
  try {

    const { username, fullName, passwordHash } = req.body;
    const email = req.body.email.trim().toLowerCase();

    if (await User.exists({ email })) {
      const error = new Error("Email already in use");
      error.status = 409; // 409 Conflict
      return next(error);
    }

    const uniqueUsername = await generateUniqueUsername(username.trim());


    const newUser = await User.create({
      username: uniqueUsername,
      email,
      passwordHash,
      fullName: fullName.trim(),
    });

    return res.status(201).json({
      message: "User created successfully",
      user: {
        id: newUser._id,
        username: newUser.username,
        email: newUser.email,
        fullName: newUser.fullName,
        createdAt: newUser.createdAt,
      },
    });
  } catch (err) {
  
    if (err.code === 11000) {
      const error = new Error("Email or username was just taken, please try again");
      error.status = 409;
      return next(error);
    }
    next(err);
  }
};

module.exports = signupController;
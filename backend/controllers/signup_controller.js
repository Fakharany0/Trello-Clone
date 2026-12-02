const User = require("../models/User");

const signup_controller = async (req, res, next) => {
  try {
    const { username, fullName, email, passwordHash } = req.body;

    if (typeof username !== "string" || username.trim().length < 2) {
      const error = new Error("Username must be at least 2 characters");
      error.status = 400;
      return next(error);
    }

    if (typeof fullName !== "string" || fullName.trim().length < 2) {
      const error = new Error("Full name must be at least 2 characters");
      error.status = 400;
      return next(error);
    }

    const newUser = await User.create({
      username: username.trim(),
      email: email.trim().toLowerCase(),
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
      const error = new Error("Username or email is already in use");
      error.status = 409; //409 is the HTTP status code for Conflict
      return next(error);
    }
    next(err);
  }
};

module.exports = signup_controller;

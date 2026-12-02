const User = require("../models/User");
const Joi = require("joi");

const signupSchema = Joi.object({
  username: Joi.string().trim().min(2).required(),

  fullName: Joi.string().trim().required(),

  email: Joi.string().trim().lowercase().email().required(),
});
const signup_controller = async (req, res, next) => {
  try {
    const { username, fullName, email, passwordHash } = req.body || {};
    const { error: validationError, value } = signupSchema.validate({
      username,
      fullName,
      email,
    });
    if (validationError) {
      const error = new Error(validationError.details[0].message);
      error.status = 400;
      return next(error);
    }

    const newUser = await User.create({
      username: value.username,
      email: value.email,
      passwordHash,
      fullName: value.fullName,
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

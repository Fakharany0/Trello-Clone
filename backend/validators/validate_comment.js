const Joi = require("joi");

const commentSchema = Joi.object({
  content: Joi.string().trim().min(1).max(1000).required().messages({
    "string.empty": "Comment cannot be empty",
    "string.max": "Comment cannot exceed 1000 characters",
    "any.required": "Comment is required",
    "string.base": "Comment must be a string",
  }),
});

const validateComment = (req, res, next) => {
  const { error, value } = commentSchema.validate(req.body || {});

  if (error) {
    return res.status(400).json({
      msg: error.details[0].message,
    });
  }

  req.body = value;
  next();
};

module.exports = validateComment;
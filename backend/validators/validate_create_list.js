const Joi = require("joi");

const createListSchema = Joi.object({
  title: Joi.string().trim().min(1).max(100).required().messages({
    "string.empty": "List title is required",
    "string.max": "List title cannot exceed 100 characters",
    "any.required": "List title is required",
    "string.base": "List title must be a string",
  }),
});

const validateCreateList = (req, res, next) => {
  const { error, value } = createListSchema.validate(req.body || {});

  if (error) {
    return res.status(400).json({
      msg: error.details[0].message,
    });
  }

  req.body = value;

  next();
};

module.exports = validateCreateList;

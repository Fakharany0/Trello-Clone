const Joi = require("joi");

const reorderListsSchema = Joi.object({
  listIds: Joi.array()
    .items(
      Joi.string()
        .pattern(/^[0-9a-fA-F]{24}$/)
        .required()
        .messages({
          "string.pattern.base": "Each list ID must be a valid ObjectId",
        }),
    )
    .min(1)
    .unique()
    .required()
    .messages({
      "array.min": "At least one list is required",
      "array.unique": "List IDs must be unique",
      "any.required": "List IDs are required",
    }),
});

const validateReorderLists = (req, res, next) => {
  const { error, value } = reorderListsSchema.validate(req.body || {});

  if (error) {
    return res.status(400).json({
      msg: error.details[0].message,
    });
  }

  req.body = value;
  next();
};

module.exports = validateReorderLists;

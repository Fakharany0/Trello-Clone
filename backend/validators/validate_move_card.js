const Joi = require("joi");

const moveCardSchema = Joi.object({
  listId: Joi.string().required().messages({
    "any.required": "Destination list is required",
    "string.base": "Destination list must be a string",
  }),
  position: Joi.number().integer().min(0).required().messages({
    "number.base": "Position must be a number",
    "number.integer": "Position must be an integer",
    "number.min": "Position cannot be negative",
    "any.required": "Position is required",
  }),
});

const validateMoveCard = (req, res, next) => {
  const { error, value } = moveCardSchema.validate(req.body || {});

  if (error) {
    return res.status(400).json({
      msg: error.details[0].message,
    });
  }

  req.body = value;
  next();
};

module.exports = validateMoveCard;

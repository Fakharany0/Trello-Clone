
const Joi = require("joi");

const allowedColors = [
  "green",
  "yellow",
  "orange",
  "red",
  "purple",
  "blue",
];

const updateCardSchema = Joi.object({
  title: Joi.string().trim().min(1).max(200),

  description: Joi.string().allow("").max(2000),

  labels: Joi.array()
    .items(
      Joi.object({
        title: Joi.string().trim().min(1).required(),
        color: Joi.string()
          .lowercase()
          .valid(...allowedColors)
          .required(),
      })
    )
    .min(0)
    .unique((a, b) =>
        a.title.toLowerCase() === b.title.toLowerCase() &&
        a.color === b.color
    ),

  dueDate: Joi.date().iso().allow(null, ""),

  isCompleted: Joi.boolean(),
})
  .min(1)
  .unknown(false);

const validateUpdateCard = (req, res, next) => {
  const { error, value } = updateCardSchema.validate(req.body || {});

  if (error) {
    return res.status(400).json({
      msg: error.details[0].message,
    });
  }

  req.body = value;
  next();
};

module.exports = validateUpdateCard;

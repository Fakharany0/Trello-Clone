//Checks whether the data sent by the frontend is acceptable  

const Joi = require("joi"); //javaScript library used to validate data
//Frontend sends title → Joi validates title → request continues if valid

const createCardSchema = Joi.object({
  title: Joi.string().trim().min(1).max(200).required().messages({
    "string.empty": "Card title is required",
    "string.max": "Card title cannot exceed 200 characters",
    "any.required": "Card title is required",
    "string.base": "Card title must be a string",
  }),
});

const validateCreateCard = (req, res, next) => {
  const { error, value } = createCardSchema.validate(req.body || {});

  if (error) {
    return res.status(400).json({
      msg: error.details[0].message,
    });
  }

  req.body = value;

  next();
};

module.exports = validateCreateCard;

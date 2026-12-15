const validateInvitation = (req, res, next) => {
  const email = req.body?.email;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (typeof email !== "string" || !email.trim()) {
    const error = new Error("Email is required");
    error.status = 400;
    return next(error);
  }

  if (!emailRegex.test(email.trim())) {
    const error = new Error("Invalid email format");
    error.status = 400;
    return next(error);
  }

  req.invitedEmail = email.trim().toLowerCase();
  next();
};

module.exports = validateInvitation;

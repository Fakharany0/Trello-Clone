const me_controller = (req, res) => {
  const { _id, username, email, fullName, createdAt } = req.user;
  res.status(200).json({
    user: { id: _id, username, email, fullName, createdAt },
  });
};

module.exports = me_controller;
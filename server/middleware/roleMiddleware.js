
const allowRoles = (...roles) => (req, res, next) => {
  const userRole = req.user?.role;

  if (!userRole || !roles.includes(userRole)) {
    return res.status(403).json({
      message: "Access forbidden for this role"
    });
  }

  next();
};

module.exports = { allowRoles };

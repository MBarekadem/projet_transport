
const jwt = require("jsonwebtoken");
const Chauffeur = require("../models/Chouffeur");

const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Authentication required"
      });
    }

    const token = header.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 1. Administrateur : pas de compte MongoDB
    if (decoded.role === "admin") {
      req.user = {
        role: "admin"
      };

      req.role = "admin";
      return next();
    }

    // 2. Chauffeur : compte dans MongoDB
    if (decoded.role !== "chauffeur" || !decoded.id) {
      return res.status(401).json({
        message: "Invalid account or role"
      });
    }

    const chauffeur = await Chauffeur.findById(decoded.id)
      .select("-password");

    if (!chauffeur || chauffeur.isActive === false) {
      return res.status(401).json({
        message: "Invalid or inactive account"
      });
    }

    req.user = {
      id: chauffeur._id,
      role: "chauffeur"
    };

    req.role = "chauffeur";
    req.chauffeur = chauffeur;

    // Compatibilité avec tes anciennes routes
    req.Chouffeur = chauffeur;

    next();

  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token"
    });
  }
};

// Middleware réservé à l'administrateur
const requireAdmin = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({
      message: "Access denied: Admin only"
    });
  }

  next();
};

module.exports = {
  protect,
  requireAdmin
};

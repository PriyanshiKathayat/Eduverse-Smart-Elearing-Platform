const jwt = require("jsonwebtoken");

// Protect middleware: verifies JWT and attaches user info to req
const protect = (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return res.status(401).json({ error: "Not authorized, no token provided" });
  }

  if (!process.env.JWT_SECRET) {
    console.error("❌ JWT secret not configured");
    return res.status(500).json({ error: "Server misconfiguration" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user info from token payload
    req.user = { id: decoded.id, role: decoded.role };

    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Token expired" });
    }
    console.error("❌ Token verification failed:", err.message);
    return res.status(401).json({ error: "Not authorized, invalid or expired token" });
  }
};

// Role-based middleware: restricts access to specific roles
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Forbidden: insufficient permissions" });
    }
    next();
  };
};

// Admin-only middleware with ID verification
const adminOnly = (req, res, next) => {
  const adminId = process.env.ADMIN_ID;
  
  if (!adminId) {
    console.error("❌ ADMIN_ID not configured in environment");
    return res.status(500).json({ error: "Admin not configured" });
  }

  if (req.user.id !== adminId) {
    return res.status(403).json({ error: "Admin access denied - invalid admin ID" });
  }

  next();
};

module.exports = { protect, authorize, adminOnly };
const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Access denied. No token provided.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, clearance_level, email }
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token.' });
  }
};

const requireClearance = (requiredLevel) => {
  return (req, res, next) => {
    if (!req.user || req.user.clearance_level < requiredLevel) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Requires clearance level ${requiredLevel}. Your level: ${req.user ? req.user.clearance_level : 'None'}`,
      });
    }
    next();
  };
};

module.exports = { verifyToken, requireClearance };

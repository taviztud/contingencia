const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'contingencia-secret-key-2024';

/**
 * Middleware to verify JWT token
 */
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Token de acceso requerido'
    });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Token expirado'
        });
      }
      
      return res.status(403).json({
        success: false,
        message: 'Token inválido'
      });
    }

    req.user = user;
    next();
  });
};

/**
 * Middleware to verify admin role
 */
const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Acceso restringido a administradores'
    });
  }
  next();
};

/**
 * Combined middleware: authenticate and require admin
 */
const authenticateAdmin = [authenticateToken, requireAdmin];

module.exports = {
  authenticateToken,
  requireAdmin,
  authenticateAdmin
};
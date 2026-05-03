const jwt = require('jsonwebtoken');

/**
 * Verifies Bearer JWT issued by POST /api/admin/login (payload: adminId, role: 'admin').
 */
function protectAdmin(req, res, next) {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) {
      return res.status(401).json({ success: false, message: 'Access denied. No token provided.' });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.role !== 'admin' || !decoded.adminId) {
      return res.status(401).json({ success: false, message: 'Invalid admin token.' });
    }
    req.admin = {
      adminId: decoded.adminId,
      username: decoded.username,
    };
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token.' });
  }
}

module.exports = { protectAdmin };

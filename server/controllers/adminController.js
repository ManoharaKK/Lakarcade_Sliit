const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');

function signAdminToken(admin) {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
  }
  return jwt.sign(
    {
      adminId: admin._id.toString(),
      username: admin.username,
      role: 'admin',
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
}

/** Create admin account (protected by ADMIN_SETUP_SECRET). */
exports.registerAdmin = async (req, res) => {
  try {
    const { username, password, setupSecret } = req.body;

    if (!process.env.ADMIN_SETUP_SECRET) {
      return res.status(503).json({
        success: false,
        message: 'Admin registration is disabled (ADMIN_SETUP_SECRET not set on server).',
      });
    }

    if (setupSecret !== process.env.ADMIN_SETUP_SECRET) {
      return res.status(403).json({ success: false, message: 'Invalid setup secret.' });
    }

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username and password are required.',
      });
    }

    const normalized = String(username).trim().toLowerCase();
    const existing = await Admin.findOne({ username: normalized });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'An admin with this username already exists.',
      });
    }

    const admin = new Admin({ username: normalized, password });
    await admin.save();

    res.status(201).json({
      success: true,
      message: 'Admin created successfully.',
      data: { admin: admin.toJSON() },
    });
  } catch (error) {
    console.error('registerAdmin error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Internal server error',
    });
  }
};

exports.loginAdmin = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username and password are required.',
      });
    }

    const normalized = String(username).trim().toLowerCase();
    const admin = await Admin.findOne({ username: normalized }).select('+password');

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password.',
      });
    }

    const ok = await admin.comparePassword(password);
    if (!ok) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password.',
      });
    }

    let token;
    try {
      token = signAdminToken(admin);
    } catch (e) {
      console.error(e);
      return res.status(500).json({
        success: false,
        message: 'Server misconfiguration: JWT_SECRET is required for admin login.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        admin: { username: admin.username, id: admin._id.toString() },
      },
    });
  } catch (error) {
    console.error('loginAdmin error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Internal server error',
    });
  }
};

exports.getMe = async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin.adminId);
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Admin not found.' });
    }
    res.status(200).json({
      success: true,
      data: { admin: admin.toJSON() },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

import jwt from 'jsonwebtoken';
import Admin from '../models/AdminModel.js';

// Middleware to check if admin is logged in
export const protect = async (req, res, next) => {
  try {
    // Get token from cookies or headers
    const token = req.cookies?.token || req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ success: false, message: "Please log in first!" });
    }

    // Verify token
    // eslint-disable-next-line no-undef
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');

    // Find admin and attach to request (exclude password)
    req.admin = await Admin.findById(decoded.id).select('-password');
    if (!req.admin) {
      return res.status(401).json({ success: false, message: "Admin not found!" });
    }

    next(); // All good, proceed
  } catch (err) {
    return res.status(401).json({ success: false, message: "Invalid or expired token!" });
  }
};

// Middleware to check admin role (only "admin" role is allowed now)
export const authorize = () => (req, res, next) => {
  // Since we're only supporting the "admin" role, ensure that req.admin.role is "admin"
  if (req.admin?.role !== 'admin') {
    return res.status(403).json({ success: false, message: "You don't have permission!" });
  }
  next();
};

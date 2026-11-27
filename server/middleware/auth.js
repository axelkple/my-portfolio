import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Any logged-in user (role "user" or "admin")
export const requireAuth = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    const token = header?.startsWith('Bearer ') ? header.slice(7) : req.cookies?.token;
    if (!token) return res.status(401).json({ message: 'Authentication required' });

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id);
    if (!user) return res.status(401).json({ message: 'User no longer exists' });

    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};

// Admin only. Always place AFTER requireAuth.
export const requireAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

// The user themself, or an admin
export const requireSelfOrAdmin = (req, res, next) => {
  if (req.user.role === 'admin' || String(req.user._id) === req.params.id) return next();
  res.status(403).json({ message: 'Forbidden' });
};
import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';

// Verify the token and load the user it belongs to.
export default async function authMiddleware(req, res, next) {
  res.set('Cache-Control', 'no-store');
  const authorization = req.get('Authorization') || '';
  const match = authorization.match(/^Bearer ([^ ]+)$/i);
  if (!match) return res.json({ success: false, message: 'Please log in.' });

  let token;
  try {
    token = jwt.verify(match[1], process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return res.json({ success: false, message: 'Your session has expired. Please log in again.' });
  }

  try {
    const user = await User.findByPk(token.id, {
      attributes: ['id', 'name', 'email', 'address', 'role', 'createdAt', 'updatedAt'],
    });
    if (!user || user.role !== token.role) {
      return res.json({ success: false, message: 'Please log in again.' });
    }
    req.user = user;
    next();
  } catch {
    res.json({ success: false, message: 'Something went wrong. Please try again.' });
  }
}

// Allow only administrators.
export function isAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.json({ success: false, message: 'You do not have access to this page.' });
  }
  next();
}

// Allow only customers.
export function isUser(req, res, next) {
  if (req.user.role !== 'user') {
    return res.json({ success: false, message: 'You do not have access to this page.' });
  }
  next();
}

// Allow only store owners.
export function isOwner(req, res, next) {
  if (req.user.role !== 'owner') {
    return res.json({ success: false, message: 'You do not have access to this page.' });
  }
  next();
}

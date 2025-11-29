import jwt from 'jsonwebtoken';
import { findUserById } from '../db.js';

export function requireAuth(req, res, next) {
  const hdr = req.headers.authorization || '';
  const token = hdr.startsWith('Bearer ') ? hdr.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Missing token' });
  try { const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret'); req.userId = payload.userId; next(); }
  catch { return res.status(401).json({ error: 'Invalid token' }); }
}

export async function requireManager(req, res, next) {
  const user = await findUserById(req.userId);
  if (!user) return res.status(401).json({ error: 'User not found' });
  if (user.role !== 'manager') return res.status(403).json({ error: 'Manager only' });
  next();
}

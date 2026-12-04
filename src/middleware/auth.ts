import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthUser {
  userId: string;
  email: string;
  name: string;
  firstName: string;
  username: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

const JWT_SECRET = process.env.JWT_SECRET || 'devcraft-guided-dev-secret-change-in-prod';

export function issueSessionToken(req: Request, res: Response): void {
  const { email, name, username } = req.body as {
    email?: string;
    name?: string;
    username?: string;
  };

  const resolvedEmail = (email || 'kaushalya@devcraft.io').trim().toLowerCase();
  const resolvedName = (name || 'DevCraft Learner').trim();
  const firstName = resolvedName.split(/\s+/)[0] || 'Builder';
  const resolvedUsername = (username || resolvedEmail.split('@')[0] || 'learner').trim();

  const payload: AuthUser = {
    userId: resolvedEmail,
    email: resolvedEmail,
    name: resolvedName,
    firstName,
    username: resolvedUsername,
  };

  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: payload });
}

export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing or invalid authorization token' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthUser;
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ error: 'Expired or invalid session token' });
  }
}

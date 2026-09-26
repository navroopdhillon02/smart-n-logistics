import { NextRequest } from 'next/server';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

export type AuthUser = {
  userId: string;
  email: string;
  name: string;
  role: 'head' | 'employee';
};

/**
 * Reads and verifies the Bearer token from the Authorization header.
 * Returns the decoded user, or null if missing/invalid.
 * NEVER trust a userId/name/role sent in the request body — always use this.
 */
export function getUserFromRequest(req: NextRequest): AuthUser | null {
  const authHeader = req.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthUser;
    return decoded;
  } catch {
    return null;
  }
}

/** Throws-free guard: returns the user or a 401-ready null */
export function requireAuth(req: NextRequest): AuthUser | null {
  return getUserFromRequest(req);
}

/** Returns true only if the verified user is a head */
export function isHead(user: AuthUser | null): boolean {
  return !!user && user.role === 'head';
}
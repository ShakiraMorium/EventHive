import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import type { Role } from '../modules/auth/auth.controller';
import { AppError } from '../utils/app.error';

const ROLES: readonly string[] = ['attendee', 'organizer'];

/**
 * Accepts both `Authorization: Bearer <token>` and `Authorization: <token>`.
 * Missing / malformed / expired / invalid token -> 401.
 */
export const authenticate = (req: Request, _res: Response, next: NextFunction): void => {
  const header = req.headers.authorization?.trim();
  if (!header) {
    return next(new AppError(401, 'Authentication required'));
  }

  const token = header.replace(/^Bearer\s+/i, '').trim();
  if (!token || /\s/.test(token)) {
    return next(new AppError(401, 'Invalid or malformed token'));
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
    if (
      typeof decoded === 'string' ||
      !Number.isInteger(decoded.id) ||
      !ROLES.includes(decoded.role)
    ) {
      return next(new AppError(401, 'Invalid token payload'));
    }

    req.user = { id: decoded.id as number, role: decoded.role as Role };
    next();
  } catch {
    next(new AppError(401, 'Invalid or expired token'));
  }
};

/** Valid token but wrong role -> 403. Must run after `authenticate`. */
export const authorize =
  (...roles: Role[]) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError(401, 'Authentication required'));
    }
    if (!roles.includes(req.user.role)) {
      return next(new AppError(403, 'You do not have permission to perform this action'));
    }
    next();
  };
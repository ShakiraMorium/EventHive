
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../utils/app.error.js';

// User roles
export type Role = 'attendee' | 'organizer';

const ROLES: readonly Role[] = ['attendee', 'organizer'];

/**
 * Authenticate user using JWT.
 * Accepts:
 * Authorization: Bearer <token>
 * Authorization: <token>
 */
export const authenticate = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const header = req.headers.authorization?.trim();

  if (!header) {
    return next(new AppError(401, 'Authentication required'));
  }

  const token = header.replace(/^Bearer\s+/i, '').trim();

  if (!token || /\s/.test(token)) {
    return next(new AppError(401, 'Invalid or malformed token'));
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET, {
      algorithms: ['HS256'],
    });

    if (
      typeof decoded === 'string' ||
      !Number.isInteger(decoded.id) ||
      !ROLES.includes(decoded.role as Role)
    ) {
      return next(new AppError(401, 'Invalid token payload'));
    }

    req.user = {
      id: decoded.id as number,
      role: decoded.role as Role,
    };

    next();
  } catch {
    next(new AppError(401, 'Invalid or expired token'));
  }
};

/**
 * Check whether the authenticated user has the required role.
 */
export const authorize =
  (...roles: Role[]) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError(401, 'Authentication required'));
    }

    if (roles.length > 0 && !roles.includes(req.user.role)) {
      return next(
        new AppError(403, 'You do not have permission to perform this action')
      );
    }

    next();
  };

/**
 * Combined authentication and authorization middleware.
 *
 * Example:
 * auth('organizer')
 * auth('attendee', 'organizer')
 */
export const auth = (...roles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    authenticate(req, res, (error?: unknown) => {
      if (error) {
        return next(error);
      }

      authorize(...roles)(req, res, next);
    });
  };
};

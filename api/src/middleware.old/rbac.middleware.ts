import type { Request, Response, NextFunction } from 'express';
import { ForbiddenError, UnauthorizedError } from '../utils/errors.js';

export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (!req.auth?.role || req.auth.role !== 'admin') {
    throw new ForbiddenError('Admin access required');
  }
  next();
}

export function requireUser(req: Request, _res: Response, next: NextFunction): void {
  if (!req.auth?.userId) {
    throw new UnauthorizedError('Authentication required');
  }
  next();
}

export function requireSelfAccess(req: Request, _res: Response, next: NextFunction): void {
  const requestedUserId = req.params.userId;

  if (req.auth?.userId !== requestedUserId) {
    throw new ForbiddenError('Cannot access other users data');
  }

  next();
}

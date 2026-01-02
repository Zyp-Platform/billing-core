import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors.js';
import { ErrorCode } from '../types/enums.js';
import logger from '../utils/logger.js';

export function errorHandler(err: Error, req: Request, res: Response, _next: NextFunction): void {
  logger.error('Error occurred', {
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    userId: req.auth?.userId,
  });

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.errorCode,
      message: err.message,
      ...(err.details && { ...err.details }),
    });
    return;
  }

  // Handle express-jwt UnauthorizedError
  if (err.name === 'UnauthorizedError') {
    res.status(401).json({
      error: ErrorCode.UNAUTHORIZED,
      message: 'Authentication required',
    });
    return;
  }

  // Default 500 error
  res.status(500).json({
    error: ErrorCode.INTERNAL_ERROR,
    message: 'An unexpected error occurred',
  });
}

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    error: 'NOT_FOUND',
    message: 'Endpoint not found',
  });
}

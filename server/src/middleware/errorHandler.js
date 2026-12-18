import { AppError } from '../utils/errors.js';
import { env } from '../config/env.js';

export function notFoundHandler(_req, _res, next) {
  next(new AppError('Route not found', 404, 'ROUTE_NOT_FOUND'));
}

export function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || 500;
  const code = err.code || 'INTERNAL_ERROR';

  const response = {
    success: false,
    error: {
      code,
      message: err.isOperational ? err.message : 'Internal server error',
    },
  };

  if (err.details) {
    response.error.details = err.details;
  }

  if (!env.isProduction && !err.isOperational) {
    response.error.stack = err.stack;
  }

  if (!err.isOperational) {
    console.error('[Unhandled Error]', err);
  }

  res.status(statusCode).json(response);
}

import { NextFunction, Request, Response } from 'express';
import { Error as MongooseError } from 'mongoose';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(AppError.notFound(`Route not found: ${req.method} ${req.originalUrl}`, 'ROUTE_NOT_FOUND'));
}

interface HttpLikeError {
  type?: string;
  status?: number;
  code?: number | string;
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (res.headersSent) return;

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      code: err.code,
      message: err.message,
      ...(err.errors ? { errors: err.errors } : {}),
    });
    return;
  }

  const httpErr = (typeof err === 'object' && err !== null ? err : {}) as HttpLikeError;

  // body-parser errors
  if (httpErr.type === 'entity.parse.failed') {
    res.status(400).json({ success: false, code: 'INVALID_JSON', message: 'Malformed JSON request body.' });
    return;
  }
  if (httpErr.type === 'entity.too.large') {
    res.status(413).json({ success: false, code: 'PAYLOAD_TOO_LARGE', message: 'Request body is too large.' });
    return;
  }

  if (err instanceof MongooseError.CastError) {
    res.status(400).json({ success: false, code: 'INVALID_ID', message: 'Invalid identifier supplied.' });
    return;
  }
  if (err instanceof MongooseError.ValidationError) {
    const errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    res.status(422).json({ success: false, code: 'VALIDATION_ERROR', message: 'Validation failed.', errors });
    return;
  }
  if (httpErr.code === 11000) {
    res.status(409).json({ success: false, code: 'DUPLICATE', message: 'A record with these details already exists.' });
    return;
  }

  console.error('[error]', err);
  res.status(500).json({
    success: false,
    code: 'INTERNAL_ERROR',
    message: env.isProduction
      ? 'Something went wrong. Please try again later.'
      : err instanceof Error
        ? err.message
        : 'Unexpected error.',
  });
}

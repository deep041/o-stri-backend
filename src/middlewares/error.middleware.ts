import { ErrorRequestHandler, RequestHandler } from 'express';

export const notFoundHandler: RequestHandler = (req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error?.code === 11000) {
    res.status(409).json({ success: false, message: 'A record with that value already exists' });
    return;
  }

  if (error?.name === 'CastError') {
    res.status(400).json({ success: false, message: 'Invalid ID format' });
    return;
  }

  if (error?.name === 'ValidationError') {
    const errors = Object.values(error.errors || {}).map((item: any) => ({
      field: item.path,
      message: item.message,
    }));
    res.status(400).json({ success: false, message: 'Validation failed', errors });
    return;
  }

  const statusCode = error?.statusCode && Number.isInteger(error.statusCode) ? error.statusCode : 500;
  res.status(statusCode).json({
    success: false,
    message: statusCode === 500 ? 'Internal server error' : error.message,
    ...(error.details ? { errors: error.details } : {}),
  });
};

import { ApiResponse } from '../utils/apiResponse.js';
import { config } from '../config/env.js';

export const notFoundHandler = (req, res, next) => {
  return ApiResponse.error(
    res,
    `Cannot find resource at [${req.method}] ${req.originalUrl}`,
    404
  );
};

export const globalErrorHandler = (err, req, res, next) => {
  console.error('🔥 [Unhandled Error]:', err);

  const isCorsError = typeof err.message === 'string' && err.message.includes('not allowed by CORS');
  const statusCode = isCorsError ? 403 : err.statusCode || 500;
  const isProd = config.env === 'production';
  const message =
    isProd && statusCode >= 500
      ? 'Internal Server Error'
      : err.message || 'Internal Server Error';

  return ApiResponse.error(
    res,
    message,
    statusCode,
    !isProd ? { stack: err.stack } : null
  );
};

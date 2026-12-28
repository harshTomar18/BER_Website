import { ApiResponse } from '../utils/apiResponse.js';

// In-memory sliding window rate limiter with periodic stale-entry pruning
const requestCounts = new Map();
const MAX_TRACKED_IPS = 10000;

const pruneStaleEntries = (windowMs) => {
  const now = Date.now();
  for (const [key, timestamps] of requestCounts.entries()) {
    const valid = timestamps.filter((t) => now - t < windowMs);
    if (valid.length === 0) {
      requestCounts.delete(key);
    } else {
      requestCounts.set(key, valid);
    }
  }
};

export const rateLimiter = (options = { windowMs: 60 * 1000, max: 10 }) => {
  const { windowMs, max } = options;

  // Periodic cleanup to prevent unbounded memory growth
  const cleanupTimer = setInterval(() => pruneStaleEntries(windowMs), Math.max(windowMs, 60 * 1000));
  if (typeof cleanupTimer.unref === 'function') {
    cleanupTimer.unref();
  }

  return (req, res, next) => {
    // Relies on app.set('trust proxy', 1) rather than blindly trusting raw x-forwarded-for
    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();

    if (requestCounts.size > MAX_TRACKED_IPS) {
      pruneStaleEntries(windowMs);
    }

    const timestamps = requestCounts.get(ip) || [];
    const validTimestamps = timestamps.filter((time) => now - time < windowMs);

    if (validTimestamps.length >= max) {
      return ApiResponse.error(
        res,
        'Too many requests from this IP. Please try again later.',
        429
      );
    }

    validTimestamps.push(now);
    requestCounts.set(ip, validTimestamps);
    next();
  };
};

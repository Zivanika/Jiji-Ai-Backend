export class AppError extends Error {
    constructor(message, statusCode = 500, isOperational = true) {
      super(message);
      this.statusCode = statusCode;
      this.isOperational = isOperational;
      this.timestamp = new Date().toISOString();
      Error.captureStackTrace(this, this.constructor);
    }
  }
  
  // Error handler middleware
  export const errorHandler = (err, req, res, next) => {
    console.error('Error:', {
      message: err.message,
      stack: err.stack,
      timestamp: new Date().toISOString(),
      path: req.path,
      method: req.method
    });
  
    // Default error values
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal Server Error';
  
    // Handle specific error types
    if (err.name === 'ValidationError') {
      statusCode = 400;
      message = 'Validation Error';
    }
  
    if (err.code === '23505') { // Postgres unique violation
      statusCode = 409;
      message = 'Resource already exists';
    }
  
    if (err.code === '23503') { // Postgres foreign key violation
      statusCode = 400;
      message = 'Referenced resource does not exist';
    }
  
    // Don't leak error details in production
    const isDevelopment = process.env.NODE_ENV === 'development';
    
    res.status(statusCode).json({
      success: false,
      error: {
        message: message,
        statusCode: statusCode,
        timestamp: new Date().toISOString(),
        ...(isDevelopment && { stack: err.stack })
      }
    });
  };
  
  // 404 handler
  export const notFoundHandler = (req, res) => {
    res.status(404).json({
      success: false,
      error: {
        message: `Route ${req.originalUrl} not found`,
        statusCode: 404,
        timestamp: new Date().toISOString()
      }
    });
  };
  
  // Async handler wrapper to catch errors in async route handlers
  export const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
  
  export default { errorHandler, notFoundHandler, asyncHandler, AppError };
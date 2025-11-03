// src/middleware/errorHandler.js

export class ApiError extends Error {
  constructor(message, statusCode = 500, apiName = null, originalError = null) {
    super(message);
    this.statusCode = statusCode;
    this.apiName = apiName;
    this.originalError = originalError;
    this.timestamp = new Date().toISOString();
  }
}

export const errorHandler = (err, req, res, next) => {
  const error = {
    message: err.message,
    statusCode: err.statusCode || 500,
    apiName: err.apiName || 'unknown',
    timestamp: err.timestamp || new Date().toISOString()
  };

  console.error(`❌ Erreur [${error.apiName}]: ${error.message}`);

  res.status(error.statusCode).json({
    error,
    success: false
  });
};

export const tryCatchWrapper = (fn) => {
  return async (req, res, next) => {
    try {
      await fn(req, res, next);
    } catch (error) {
      next(error);
    }
  };
};

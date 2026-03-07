// Handle Mongoose CastError (invalid ObjectId)
const handleCastError = (err) => {
  return { status: 400, message: `Invalid ${err.path}: ${err.value}` };
};

// Handle Mongoose duplicate key error
const handleDuplicateKey = (err) => {
  const field = Object.keys(err.keyValue)[0];
  return { status: 409, message: `${field} already exists` };
};

// Handle Mongoose validation errors
const handleValidationError = (err) => {
  const messages = Object.values(err.errors).map((e) => e.message);
  return { status: 400, message: messages.join('. ') };
};

// Handle JWT errors
const handleJWTError = () => ({ status: 401, message: 'Invalid token. Please log in again.' });
const handleJWTExpiredError = () => ({ status: 401, message: 'Token expired. Please log in again.' });

export const errorHandler = (err, req, res, next) => {
  let status = err.statusCode || err.status || 500;
  let message = err.message || 'Internal Server Error';

  if (err.name === 'CastError') ({ status, message } = handleCastError(err));
  if (err.code === 11000) ({ status, message } = handleDuplicateKey(err));
  if (err.name === 'ValidationError') ({ status, message } = handleValidationError(err));
  if (err.name === 'JsonWebTokenError') ({ status, message } = handleJWTError());
  if (err.name === 'TokenExpiredError') ({ status, message } = handleJWTExpiredError());

  if (process.env.NODE_ENV === 'development') {
    console.error(`[Error] ${status} - ${message}`, err.stack);
  }

  res.status(status).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

export const notFound = (req, res, next) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
};

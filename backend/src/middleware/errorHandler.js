export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      message: 'Uploaded image exceeds the 5 MB limit. Please choose a smaller photo.',
    });
  }

  const statusCode = err.statusCode || (err.name === 'MulterError' ? 400 : 500);
  return res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal server error',
  });
}

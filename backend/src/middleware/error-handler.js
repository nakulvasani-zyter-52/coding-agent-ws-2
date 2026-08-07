function errorHandler(err, req, res, _next) {
  console.error('Unhandled error:', err.message);

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON in request body', code: 'INVALID_INPUT' });
  }

  res.status(500).json({ error: 'Internal server error', code: 'INTERNAL_ERROR' });
}

module.exports = { errorHandler };

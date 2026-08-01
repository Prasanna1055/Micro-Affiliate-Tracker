function errorHandler(err, req, res, next) {
  console.error('[Tracking Service Error]:', err);
  res.status(500).json({ error: 'Internal tracking service error' });
}

module.exports = errorHandler;

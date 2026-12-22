export function notFound(_req, res) {
  res.status(404).json({ error: 'API endpoint not found.' });
}

export function errorHandler(err, _req, res, _next) {
  if (err.name === 'ZodError') {
    const fieldErrors = {};
    for (const issue of err.issues) {
      const key = issue.path.join('.') || 'form';
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return res.status(400).json({
      error: err.issues[0]?.message || 'Validation failed.',
      fieldErrors,
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ error: `Invalid ${err.path || 'identifier'} provided.` });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(409).json({ error: `A record with that ${field} already exists.` });
  }

  if (err.name === 'ValidationError') {
    const first = Object.values(err.errors)[0];
    return res.status(400).json({ error: first?.message || 'Database validation failed.' });
  }

  const status = err.statusCode || 500;
  if (status >= 500) {
    console.error('[Server Error]', err);
  }
  return res.status(status).json({
    error: status >= 500 && process.env.NODE_ENV === 'production'
      ? 'Something went wrong on the server.'
      : err.message || 'Internal server error.',
  });
}

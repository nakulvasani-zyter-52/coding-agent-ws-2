function validateCreateComment(body) {
  if (!body || typeof body.body !== 'string' || body.body.trim() === '') {
    return { valid: false, error: 'Comment body is required and must be non-empty', code: 'EMPTY_BODY' };
  }
  return { valid: true };
}

module.exports = { validateCreateComment };

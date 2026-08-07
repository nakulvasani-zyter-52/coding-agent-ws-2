const { VALID_STATUSES, ALLOWED_TRANSITIONS } = require('../models/issue');

function validateCreateIssue(body) {
  if (!body || typeof body.title !== 'string' || body.title.trim() === '') {
    return { valid: false, error: 'Title is required and must be non-empty', code: 'EMPTY_TITLE' };
  }
  if (body.description === undefined || body.description === null || typeof body.description !== 'string') {
    return { valid: false, error: 'Description is required', code: 'INVALID_INPUT' };
  }
  return { valid: true };
}

function validateStatusTransition(currentStatus, newStatus) {
  if (!VALID_STATUSES.includes(newStatus)) {
    return { valid: false, error: `Unknown status: ${newStatus}`, code: 'UNKNOWN_STATUS', httpStatus: 400 };
  }

  const allowedNext = ALLOWED_TRANSITIONS[currentStatus];
  if (allowedNext !== newStatus) {
    return {
      valid: false,
      error: `Cannot transition from '${currentStatus}' to '${newStatus}'. Allowed: ${currentStatus} → ${allowedNext || 'none (terminal state)'}`,
      code: 'INVALID_TRANSITION',
      httpStatus: 422,
    };
  }

  return { valid: true };
}

function validateStatusFilter(status) {
  if (status && !VALID_STATUSES.includes(status)) {
    return { valid: false, error: `Unknown status filter: ${status}`, code: 'UNKNOWN_STATUS' };
  }
  return { valid: true };
}

module.exports = { validateCreateIssue, validateStatusTransition, validateStatusFilter };

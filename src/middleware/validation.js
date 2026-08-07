const { VALID_STATUSES, ALLOWED_TRANSITIONS, getIssueById } = require('../models/issue');

function validateCreateIssue(req, res, next) {
  const { title, description } = req.body;

  if (title === undefined || title === null) {
    return res.status(400).json({ error: 'title is required' });
  }

  if (typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({ error: 'title must be a non-empty string' });
  }

  if (description === undefined || description === null) {
    return res.status(400).json({ error: 'description is required' });
  }

  if (typeof description !== 'string') {
    return res.status(400).json({ error: 'description must be a string' });
  }

  next();
}

function validateStatusTransition(req, res, next) {
  const { id } = req.params;
  const { status } = req.body;

  if (status === undefined || status === null) {
    return res.status(400).json({ error: 'status is required' });
  }

  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: `Invalid status: '${status}'. Must be one of: ${VALID_STATUSES.join(', ')}` });
  }

  const issue = getIssueById(id);
  if (!issue) {
    return res.status(404).json({ error: `Issue with id '${id}' not found` });
  }

  const allowedNext = ALLOWED_TRANSITIONS[issue.status];
  if (!allowedNext.includes(status)) {
    return res.status(422).json({
      error: `Cannot transition from '${issue.status}' to '${status}'. Allowed transitions from '${issue.status}': ${allowedNext.length ? allowedNext.join(', ') : 'none'}`,
    });
  }

  req.issue = issue;
  next();
}

function validateCreateComment(req, res, next) {
  const { id } = req.params;
  const { body } = req.body;

  const issue = getIssueById(id);
  if (!issue) {
    return res.status(404).json({ error: `Issue with id '${id}' not found` });
  }

  if (body === undefined || body === null) {
    return res.status(400).json({ error: 'body is required' });
  }

  if (typeof body !== 'string' || body.trim() === '') {
    return res.status(400).json({ error: 'body must be a non-empty string' });
  }

  req.issue = issue;
  next();
}

function validateGetComments(req, res, next) {
  const { id } = req.params;

  const issue = getIssueById(id);
  if (!issue) {
    return res.status(404).json({ error: `Issue with id '${id}' not found` });
  }

  req.issue = issue;
  next();
}

function validateStatusFilter(req, res, next) {
  const { status } = req.query;

  if (status && !VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: `Invalid status filter: '${status}'. Must be one of: ${VALID_STATUSES.join(', ')}` });
  }

  next();
}

module.exports = {
  validateCreateIssue,
  validateStatusTransition,
  validateCreateComment,
  validateGetComments,
  validateStatusFilter,
};

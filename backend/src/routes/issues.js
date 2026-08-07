const { Router } = require('express');
const { createIssue, listIssues, getIssueById, updateIssueStatus } = require('../models/issue');
const { validateCreateIssue, validateStatusTransition, validateStatusFilter } = require('../validation/issues');

const router = Router();

router.post('/issues', (req, res) => {
  const validation = validateCreateIssue(req.body);
  if (!validation.valid) {
    return res.status(400).json({ error: validation.error, code: validation.code });
  }

  const issue = createIssue(req.body.title.trim(), req.body.description);
  res.status(201).json(issue);
});

router.get('/issues', (req, res) => {
  const { status } = req.query;

  if (status) {
    const validation = validateStatusFilter(status);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error, code: validation.code });
    }
  }

  const issues = listIssues(status || null);
  res.json({ issues });
});

router.get('/issues/:id', (req, res) => {
  const issue = getIssueById(req.params.id);
  if (!issue) {
    return res.status(404).json({ error: 'Issue not found', code: 'ISSUE_NOT_FOUND' });
  }
  res.json(issue);
});

router.patch('/issues/:id/status', (req, res) => {
  const issue = getIssueById(req.params.id);
  if (!issue) {
    return res.status(404).json({ error: 'Issue not found', code: 'ISSUE_NOT_FOUND' });
  }

  const { status } = req.body;
  if (status === undefined || status === null) {
    return res.status(400).json({ error: 'Status is required', code: 'UNKNOWN_STATUS' });
  }

  const validation = validateStatusTransition(issue.status, status);
  if (!validation.valid) {
    return res.status(validation.httpStatus).json({ error: validation.error, code: validation.code });
  }

  const updated = updateIssueStatus(req.params.id, status);
  res.json(updated);
});

module.exports = router;

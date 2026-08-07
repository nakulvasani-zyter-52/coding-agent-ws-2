const { Router } = require('express');
const { createIssue, listIssues, updateIssueStatus, getIssueSummary } = require('../models/issue');
const {
  validateCreateIssue,
  validateStatusTransition,
  validateStatusFilter,
} = require('../middleware/validation');

const router = Router();

router.post('/', validateCreateIssue, (req, res) => {
  const { title, description } = req.body;
  const issue = createIssue(title.trim(), description);
  res.status(201).json(issue);
});

router.get('/', validateStatusFilter, (req, res) => {
  const { status } = req.query;
  const issues = listIssues(status || null);
  res.json({ issues });
});

router.get('/summary', (req, res) => {
  const summary = getIssueSummary();
  res.json(summary);
});

router.patch('/:id/status', validateStatusTransition, (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const updated = updateIssueStatus(id, status);
  res.json(updated);
});

module.exports = router;

const { Router } = require('express');
const { getIssueById } = require('../models/issue');
const { createComment, getCommentsByIssueId } = require('../models/comment');
const { validateCreateComment } = require('../validation/comments');

const router = Router();

router.post('/issues/:id/comments', (req, res) => {
  const issue = getIssueById(req.params.id);
  if (!issue) {
    return res.status(404).json({ error: 'Issue not found', code: 'ISSUE_NOT_FOUND' });
  }

  const validation = validateCreateComment(req.body);
  if (!validation.valid) {
    return res.status(400).json({ error: validation.error, code: validation.code });
  }

  const comment = createComment(req.params.id, req.body.body);
  res.status(201).json(comment);
});

router.get('/issues/:id/comments', (req, res) => {
  const issue = getIssueById(req.params.id);
  if (!issue) {
    return res.status(404).json({ error: 'Issue not found', code: 'ISSUE_NOT_FOUND' });
  }

  const comments = getCommentsByIssueId(req.params.id);
  res.json({ comments });
});

module.exports = router;

const { Router } = require('express');
const { createComment, getCommentsByIssueId } = require('../models/comment');
const { validateCreateComment, validateGetComments } = require('../middleware/validation');

const router = Router();

router.post('/:id/comments', validateCreateComment, (req, res) => {
  const { id } = req.params;
  const { body } = req.body;
  const comment = createComment(id, body.trim());
  res.status(201).json(comment);
});

router.get('/:id/comments', validateGetComments, (req, res) => {
  const { id } = req.params;
  const comments = getCommentsByIssueId(id);
  res.json({ comments });
});

module.exports = router;

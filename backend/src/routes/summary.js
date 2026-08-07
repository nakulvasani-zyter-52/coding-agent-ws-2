const { Router } = require('express');
const { getStatusSummary } = require('../models/issue');

const router = Router();

router.get('/summary', (req, res) => {
  const summary = getStatusSummary();
  res.json(summary);
});

module.exports = router;

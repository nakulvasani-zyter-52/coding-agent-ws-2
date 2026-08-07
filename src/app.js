const express = require('express');
const path = require('path');
const issuesRouter = require('./routes/issues');
const commentsRouter = require('./routes/comments');

const app = express();

app.use(express.json());

app.use('/api/v1/issues', issuesRouter);
app.use('/api/v1/issues', commentsRouter);

const frontendDist = path.join(__dirname, '..', 'frontend', 'dist');
app.use(express.static(frontendDist));

app.get('*', (req, res) => {
  const fs = require('fs');
  const indexPath = path.join(frontendDist, 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(404).json({ error: 'Frontend not built yet' });
  }
});

module.exports = app;

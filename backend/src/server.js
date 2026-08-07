const express = require('express');
const path = require('path');
const { initializeDatabase } = require('./db/connection');
const issueRoutes = require('./routes/issues');
const commentRoutes = require('./routes/comments');
const summaryRoutes = require('./routes/summary');
const { errorHandler } = require('./middleware/error-handler');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use('/api/v1', issueRoutes);
app.use('/api/v1', commentRoutes);
app.use('/api/v1', summaryRoutes);

const frontendPath = path.resolve(__dirname, '../../frontend/dist');
app.use(express.static(frontendPath));

app.get(/^(?!\/api).*/, (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'), (err) => {
    if (err) {
      res.status(404).json({ error: 'Frontend not built', code: 'NOT_FOUND' });
    }
  });
});

app.use(errorHandler);

initializeDatabase();

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Issue tracker backend listening on http://127.0.0.1:${PORT}`);
});

module.exports = app;

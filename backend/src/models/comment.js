const { v4: uuidv4 } = require('uuid');
const { getDatabase } = require('../db/connection');

function toCommentObject(row) {
  return {
    id: row.id,
    issueId: row.issue_id,
    body: row.body,
    createdAt: row.created_at,
  };
}

function createComment(issueId, body) {
  const db = getDatabase();
  const id = uuidv4();
  const now = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO comments (id, issue_id, body, created_at)
    VALUES (?, ?, ?, ?)
  `);

  stmt.run(id, issueId, body, now);

  return toCommentObject({
    id,
    issue_id: issueId,
    body,
    created_at: now,
  });
}

function getCommentsByIssueId(issueId) {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM comments WHERE issue_id = ? ORDER BY created_at ASC');
  return stmt.all(issueId).map(toCommentObject);
}

module.exports = { createComment, getCommentsByIssueId };

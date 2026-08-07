const { v4: uuidv4 } = require('uuid');
const { getDatabase } = require('../database');

const VALID_STATUSES = ['open', 'in_progress', 'done'];

const ALLOWED_TRANSITIONS = {
  open: ['in_progress'],
  in_progress: ['done'],
  done: [],
};

function formatIssue(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function createIssue(title, description) {
  const db = getDatabase();
  const id = uuidv4();
  const now = new Date().toISOString();

  const stmt = db.prepare(
    'INSERT INTO issues (id, title, description, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
  );
  stmt.run(id, title, description, 'open', now, now);

  return { id, title, description, status: 'open', createdAt: now, updatedAt: now };
}

function listIssues(status) {
  const db = getDatabase();

  if (status) {
    const stmt = db.prepare('SELECT * FROM issues WHERE status = ? ORDER BY created_at DESC');
    return stmt.all(status).map(formatIssue);
  }

  const stmt = db.prepare('SELECT * FROM issues ORDER BY created_at DESC');
  return stmt.all().map(formatIssue);
}

function getIssueById(id) {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM issues WHERE id = ?');
  const row = stmt.get(id);
  return row ? formatIssue(row) : null;
}

function updateIssueStatus(id, newStatus) {
  const db = getDatabase();
  const now = new Date().toISOString();

  const stmt = db.prepare('UPDATE issues SET status = ?, updated_at = ? WHERE id = ?');
  stmt.run(newStatus, now, id);

  return getIssueById(id);
}

function getIssueSummary() {
  const db = getDatabase();
  const stmt = db.prepare('SELECT status, COUNT(*) as count FROM issues GROUP BY status');
  const rows = stmt.all();

  const summary = { open: 0, in_progress: 0, done: 0 };
  for (const row of rows) {
    summary[row.status] = row.count;
  }
  return summary;
}

module.exports = {
  VALID_STATUSES,
  ALLOWED_TRANSITIONS,
  createIssue,
  listIssues,
  getIssueById,
  updateIssueStatus,
  getIssueSummary,
};

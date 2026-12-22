const { db } = require('../config/database');

function formatContact(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    message: row.message,
    status: row.status,
    createdAt: row.created_at,
  };
}

function create({ name, email, message }) {
  const result = db
    .prepare('INSERT INTO contacts (name, email, message) VALUES (?, ?, ?)')
    .run(name.trim(), email.trim(), message.trim());
  const row = db.prepare('SELECT * FROM contacts WHERE id = ?').get(result.lastInsertRowid);
  return formatContact(row);
}

function findAll() {
  const rows = db.prepare('SELECT * FROM contacts ORDER BY created_at DESC, id DESC').all();
  return rows.map(formatContact);
}

function updateStatus(id, status) {
  const allowed = ['new', 'read', 'replied'];
  if (!allowed.includes(status)) {
    const err = new Error(`Invalid status. Allowed: ${allowed.join(', ')}`);
    err.statusCode = 400;
    throw err;
  }
  const result = db
    .prepare('UPDATE contacts SET status = ? WHERE id = ?')
    .run(status, Number(id));
  if (result.changes === 0) return null;
  const row = db.prepare('SELECT * FROM contacts WHERE id = ?').get(Number(id));
  return formatContact(row);
}

module.exports = {
  create,
  findAll,
  updateStatus,
};
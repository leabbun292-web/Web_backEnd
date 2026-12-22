const { db } = require('../config/database');

function formatPublicUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    createdAt: row.created_at,
  };
}

function findById(id) {
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(Number(id));
  return formatPublicUser(row);
}

function findByEmailWithPassword(email) {
  return db
    .prepare('SELECT * FROM users WHERE LOWER(email) = LOWER(?)')
    .get(String(email || '').trim());
}

function create({ fullName, email, phone = '', passwordHash, role = 'user' }) {
  const result = db
    .prepare(
      `INSERT INTO users (full_name, email, phone, password_hash, role)
       VALUES (?, LOWER(?), ?, ?, ?)`
    )
    .run(fullName.trim(), email.trim(), String(phone).trim(), passwordHash, role);

  return findById(result.lastInsertRowid);
}

function updateProfile(id, { fullName, phone }) {
  const existing = db.prepare('SELECT * FROM users WHERE id = ?').get(Number(id));
  if (!existing) return null;

  db.prepare('UPDATE users SET full_name = ?, phone = ? WHERE id = ?').run(
    fullName !== undefined ? fullName.trim() : existing.full_name,
    phone !== undefined ? String(phone).trim() : existing.phone,
    Number(id)
  );
  return findById(id);
}

function findAll() {
  const rows = db.prepare('SELECT * FROM users ORDER BY created_at DESC, id DESC').all();
  return rows.map(formatPublicUser);
}

module.exports = {
  formatPublicUser,
  findById,
  findByEmailWithPassword,
  create,
  updateProfile,
  findAll,
};
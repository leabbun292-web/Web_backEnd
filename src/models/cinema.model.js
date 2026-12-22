const { db } = require('../config/database');

function formatCinema(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    address: row.address,
    openingHours: row.opening_hours,
    phone: row.phone,
    image: row.image,
    mapUrl: row.map_url,
    createdAt: row.created_at,
  };
}

function findAll(search) {
  if (search && search.trim()) {
    const pattern = `%${search.trim().toLowerCase()}%`;
    const rows = db
      .prepare(
        'SELECT * FROM cinemas WHERE LOWER(name) LIKE ? OR LOWER(address) LIKE ? ORDER BY id ASC'
      )
      .all(pattern, pattern);
    return rows.map(formatCinema);
  }
  const rows = db.prepare('SELECT * FROM cinemas ORDER BY id ASC').all();
  return rows.map(formatCinema);
}

function findById(id) {
  const row = db.prepare('SELECT * FROM cinemas WHERE id = ?').get(Number(id));
  return formatCinema(row);
}

module.exports = {
  formatCinema,
  findAll,
  findById,
};
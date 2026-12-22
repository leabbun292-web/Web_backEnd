const { db } = require('../config/database');

function formatPromo(row) {
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    subtitle: row.subtitle,
    badge: row.badge,
    image: row.image,
    ctaLabel: row.cta_label,
    ctaLink: row.cta_link,
    sortOrder: row.sort_order,
    isActive: Boolean(row.is_active),
  };
}

function findAll(type) {
  if (type) {
    const rows = db
      .prepare('SELECT * FROM promos WHERE is_active = 1 AND type = ? ORDER BY sort_order ASC, id ASC')
      .all(type);
    return rows.map(formatPromo);
  }
  const rows = db
    .prepare('SELECT * FROM promos WHERE is_active = 1 ORDER BY type ASC, sort_order ASC, id ASC')
    .all();
  return rows.map(formatPromo);
}

module.exports = {
  findAll,
};
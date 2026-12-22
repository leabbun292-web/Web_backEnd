const { db } = require('../config/database');

function formatItem(row) {
  if (!row) return null;
  let itemsIncluded = [];
  try {
    itemsIncluded = JSON.parse(row.items_included || '[]');
  } catch {
    itemsIncluded = [];
  }

  return {
    id: row.id,
    name: row.name,
    category: row.category,
    description: row.description,
    itemsIncluded,
    price: row.price,
    originalPrice: row.original_price,
    image: row.image,
    isBestSeller: Boolean(row.is_best_seller),
    isAvailable: Boolean(row.is_available),
  };
}

function findAll({ category, bestSeller } = {}) {
  const conditions = ['is_available = 1'];
  const params = [];

  if (category) {
    conditions.push('LOWER(category) = LOWER(?)');
    params.push(category);
  }
  if (bestSeller !== undefined) {
    conditions.push('is_best_seller = ?');
    params.push(bestSeller ? 1 : 0);
  }

  const rows = db
    .prepare(`SELECT * FROM fnb_items WHERE ${conditions.join(' AND ')} ORDER BY is_best_seller DESC, id ASC`)
    .all(...params);
  return rows.map(formatItem);
}

function findById(id) {
  const row = db.prepare('SELECT * FROM fnb_items WHERE id = ?').get(Number(id));
  return formatItem(row);
}

module.exports = {
  formatItem,
  findAll,
  findById,
};
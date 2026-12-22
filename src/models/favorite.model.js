const { db } = require('../config/database');
const { formatMovie } = require('./movie.model');

function findFavorites(clientId, genre) {
  const rows = db
    .prepare(
      `SELECT m.*, f.created_at AS favorited_at
       FROM favorites f
       JOIN movies m ON m.id = f.movie_id
       WHERE f.client_id = ?
       ORDER BY f.created_at DESC`
    )
    .all(clientId);

  let movies = rows.map((row) => ({
    ...formatMovie(row),
    isFavorite: true,
    favoritedAt: row.favorited_at,
  }));

  if (genre && genre.toLowerCase() !== 'all' && genre.toLowerCase() !== 'all genres') {
    const target = genre.toLowerCase();
    movies = movies.filter((m) => m.genres.some((g) => g.toLowerCase() === target));
  }

  return movies;
}

function isFavorite(clientId, movieId) {
  const row = db
    .prepare('SELECT id FROM favorites WHERE client_id = ? AND movie_id = ?')
    .get(clientId, Number(movieId));
  return Boolean(row);
}

function addFavorite(clientId, movieId) {
  db.prepare(
    'INSERT OR IGNORE INTO favorites (client_id, movie_id) VALUES (?, ?)'
  ).run(clientId, Number(movieId));
  return true;
}

function removeFavorite(clientId, movieId) {
  const result = db
    .prepare('DELETE FROM favorites WHERE client_id = ? AND movie_id = ?')
    .run(clientId, Number(movieId));
  return result.changes > 0;
}

function findRecentlyViewed(clientId, limit = 8) {
  const rows = db
    .prepare(
      `SELECT m.*, rv.viewed_at
       FROM recently_viewed rv
       JOIN movies m ON m.id = rv.movie_id
       WHERE rv.client_id = ?
       ORDER BY rv.viewed_at DESC
       LIMIT ?`
    )
    .all(clientId, Number(limit));

  return rows.map((row) => ({
    ...formatMovie(row),
    viewedAt: row.viewed_at,
  }));
}

function recordView(clientId, movieId) {
  db.prepare(
    `INSERT INTO recently_viewed (client_id, movie_id, viewed_at)
     VALUES (?, ?, datetime('now'))
     ON CONFLICT(client_id, movie_id) DO UPDATE SET viewed_at = datetime('now')`
  ).run(clientId, Number(movieId));
}

module.exports = {
  findFavorites,
  isFavorite,
  addFavorite,
  removeFavorite,
  findRecentlyViewed,
  recordView,
};
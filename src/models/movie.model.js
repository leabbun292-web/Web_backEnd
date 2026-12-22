const { db } = require('../config/database');

function parseJsonField(value, fallback = []) {
  if (Array.isArray(value)) return value;
  try {
    return JSON.parse(value || '[]');
  } catch {
    return fallback;
  }
}

function formatMovie(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    year: row.year,
    releaseDate: row.release_date,
    duration: row.duration,
    durationMinutes: row.duration_minutes,
    ageRating: row.age_rating,
    genres: parseJsonField(row.genres),
    formats: parseJsonField(row.formats),
    overview: row.overview,
    director: row.director,
    cast: parseJsonField(row.cast_list),
    language: row.language,
    rating: row.rating,
    ratingCountLabel: row.rating_count_label,
    poster: row.poster,
    trailerUrl: row.trailer_url,
    status: row.status,
    isUpcoming: row.status === 'upcoming',
    isTrending: Boolean(row.is_trending),
    createdAt: row.created_at,
  };
}

function findAll({ status, trending } = {}) {
  const conditions = [];
  const params = [];

  if (status) {
    conditions.push('status = ?');
    params.push(status);
  }
  if (trending !== undefined) {
    conditions.push('is_trending = ?');
    params.push(trending ? 1 : 0);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = db.prepare(`SELECT * FROM movies ${whereClause} ORDER BY id ASC`).all(...params);
  return rows.map(formatMovie);
}

function findById(id) {
  const row = db.prepare('SELECT * FROM movies WHERE id = ?').get(Number(id));
  return formatMovie(row);
}

function create(data) {
  const stmt = db.prepare(`
    INSERT INTO movies (
      title, year, release_date, duration, duration_minutes, age_rating,
      genres, formats, overview, director, cast_list, language, rating,
      rating_count_label, poster, trailer_url, status, is_trending
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const result = stmt.run(
    data.title,
    Number(data.year),
    data.releaseDate || new Date().toISOString().slice(0, 10),
    data.duration || '2h 00m',
    Number(data.durationMinutes) || 120,
    data.ageRating || 'PG-13',
    JSON.stringify(data.genres || []),
    JSON.stringify(data.formats || ['2D']),
    data.overview || '',
    data.director || '',
    JSON.stringify(data.cast || []),
    data.language || 'English',
    Number(data.rating) || 0,
    data.ratingCountLabel || '0 ratings',
    data.poster || '',
    data.trailerUrl || '',
    data.status || 'now_showing',
    data.isTrending ? 1 : 0
  );

  return findById(result.lastInsertRowid);
}

function update(id, data) {
  const existing = findById(id);
  if (!existing) return null;

  const merged = {
    title: data.title ?? existing.title,
    year: data.year ?? existing.year,
    releaseDate: data.releaseDate ?? existing.releaseDate,
    duration: data.duration ?? existing.duration,
    durationMinutes: data.durationMinutes ?? existing.durationMinutes,
    ageRating: data.ageRating ?? existing.ageRating,
    genres: data.genres ?? existing.genres,
    formats: data.formats ?? existing.formats,
    overview: data.overview ?? existing.overview,
    director: data.director ?? existing.director,
    cast: data.cast ?? existing.cast,
    language: data.language ?? existing.language,
    rating: data.rating ?? existing.rating,
    ratingCountLabel: data.ratingCountLabel ?? existing.ratingCountLabel,
    poster: data.poster ?? existing.poster,
    trailerUrl: data.trailerUrl ?? existing.trailerUrl,
    status: data.status ?? existing.status,
    isTrending: data.isTrending ?? existing.isTrending,
  };

  db.prepare(`
    UPDATE movies SET
      title = ?, year = ?, release_date = ?, duration = ?, duration_minutes = ?,
      age_rating = ?, genres = ?, formats = ?, overview = ?, director = ?,
      cast_list = ?, language = ?, rating = ?, rating_count_label = ?, poster = ?,
      trailer_url = ?, status = ?, is_trending = ?
    WHERE id = ?
  `).run(
    merged.title,
    Number(merged.year),
    merged.releaseDate,
    merged.duration,
    Number(merged.durationMinutes),
    merged.ageRating,
    JSON.stringify(merged.genres),
    JSON.stringify(merged.formats),
    merged.overview,
    merged.director,
    JSON.stringify(merged.cast),
    merged.language,
    Number(merged.rating),
    merged.ratingCountLabel,
    merged.poster,
    merged.trailerUrl,
    merged.status,
    merged.isTrending ? 1 : 0,
    Number(id)
  );

  return findById(id);
}

function remove(id) {
  const result = db.prepare('DELETE FROM movies WHERE id = ?').run(Number(id));
  return result.changes > 0;
}

module.exports = {
  formatMovie,
  findAll,
  findById,
  create,
  update,
  remove,
};
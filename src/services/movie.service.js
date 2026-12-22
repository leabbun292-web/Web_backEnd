const movieModel = require('../models/movie.model');
const showtimeModel = require('../models/showtime.model');

const ALL_GENRES = [
  'Action',
  'Animation',
  'Comedy',
  'Horror',
  'Romance',
  'Sci-Fi',
  'Drama',
];

function listMovies(query = {}) {
  const {
    status,
    genre,
    format,
    search,
    date,
    sort,
    trending,
    page = 1,
    limit,
  } = query;

  let movies = movieModel.findAll({
    status: status || undefined,
    trending: trending !== undefined ? trending === 'true' || trending === true : undefined,
  });

  if (genre && genre.toLowerCase() !== 'all' && genre.toLowerCase() !== 'all genres') {
    const targetGenre = genre.toLowerCase();
    movies = movies.filter((m) => m.genres.some((g) => g.toLowerCase() === targetGenre));
  }

  if (format && format.toLowerCase() !== 'all' && format.toLowerCase() !== 'all formats') {
    const targetFormat = format.toUpperCase();
    movies = movies.filter((m) => m.formats.some((f) => f.toUpperCase() === targetFormat));
  }

  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    movies = movies.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.overview.toLowerCase().includes(q) ||
        m.director.toLowerCase().includes(q) ||
        m.genres.some((g) => g.toLowerCase().includes(q))
    );
  }

  if (date) {
    const showtimes = showtimeModel.findShowtimes({ date });
    if (showtimes.length > 0) {
      const movieIdsOnDate = new Set(showtimes.map((s) => s.movieId));
      movies = movies.filter((m) => movieIdsOnDate.has(m.id) || m.status === 'upcoming');
    }
  }

  switch (sort) {
    case 'rating-desc':
      movies.sort((a, b) => b.rating - a.rating);
      break;
    case 'rating-asc':
      movies.sort((a, b) => a.rating - b.rating);
      break;
    case 'year-desc':
      movies.sort((a, b) => b.year - a.year);
      break;
    case 'year-asc':
      movies.sort((a, b) => a.year - b.year);
      break;
    case 'title-asc':
      movies.sort((a, b) => a.title.localeCompare(b.title));
      break;
    default:
      break;
  }

  const total = movies.length;
  const pageNum = Math.max(1, Number(page) || 1);
  if (limit) {
    const perPage = Math.max(1, Number(limit));
    const start = (pageNum - 1) * perPage;
    movies = movies.slice(start, start + perPage);
    return {
      movies,
      pagination: {
        total,
        page: pageNum,
        limit: perPage,
        totalPages: Math.ceil(total / perPage),
      },
    };
  }

  return { movies, pagination: { total, page: 1, limit: total, totalPages: 1 } };
}

function getRelatedMovies(movieId, limit = 4) {
  const movie = movieModel.findById(movieId);
  if (!movie) return null;

  const targetGenres = new Set(movie.genres.map((g) => g.toLowerCase()));
  const candidates = movieModel
    .findAll({ status: 'now_showing' })
    .filter((m) => m.id !== movie.id)
    .map((m) => {
      const overlap = m.genres.filter((g) => targetGenres.has(g.toLowerCase())).length;
      return { movie: m, overlap };
    })
    .sort((a, b) => b.overlap - a.overlap || b.movie.rating - a.movie.rating);

  return candidates.slice(0, Number(limit) || 4).map((c) => c.movie);
}

function getGenres() {
  const fromDb = new Set(ALL_GENRES);
  for (const movie of movieModel.findAll()) {
    for (const g of movie.genres) fromDb.add(g);
  }
  return Array.from(fromDb);
}

module.exports = {
  listMovies,
  getRelatedMovies,
  getGenres,
};
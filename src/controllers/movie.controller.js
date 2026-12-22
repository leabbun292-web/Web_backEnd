const movieModel = require('../models/movie.model');
const movieService = require('../services/movie.service');
const favoriteModel = require('../models/favorite.model');
const { sendSuccess, sendError } = require('../utils/apiResponse');

function getMovies(req, res) {
  const result = movieService.listMovies(req.query);
  const clientId = req.query.clientId;
  let movies = result.movies;

  if (clientId) {
    movies = movies.map((m) => ({
      ...m,
      isFavorite: favoriteModel.isFavorite(clientId, m.id),
    }));
  }

  return sendSuccess(res, movies, 'Movies retrieved', 200, result.pagination);
}

function getTrending(_req, res) {
  const result = movieService.listMovies({ status: 'now_showing', trending: true });
  return sendSuccess(res, result.movies, 'Trending movies retrieved');
}

function getUpcoming(req, res) {
  const result = movieService.listMovies({
    status: 'upcoming',
    genre: req.query.genre,
    search: req.query.search,
  });
  return sendSuccess(res, result.movies, 'Upcoming movies retrieved', 200, result.pagination);
}

function getGenres(_req, res) {
  return sendSuccess(res, movieService.getGenres(), 'Genres retrieved');
}

function getMovieById(req, res) {
  const movie = movieModel.findById(req.params.id);
  if (!movie) {
    return sendError(res, 'Movie not found', 404);
  }
  const clientId = req.query.clientId;
  const data = clientId
    ? { ...movie, isFavorite: favoriteModel.isFavorite(clientId, movie.id) }
    : movie;

  return sendSuccess(res, data, 'Movie retrieved');
}

function getRelatedMovies(req, res) {
  const related = movieService.getRelatedMovies(req.params.id, req.query.limit || 4);
  if (related === null) {
    return sendError(res, 'Movie not found', 404);
  }
  return sendSuccess(res, related, 'Related movies retrieved');
}

function createMovie(req, res) {
  const movie = movieModel.create(req.body);
  return sendSuccess(res, movie, 'Movie created', 201);
}

function updateMovie(req, res) {
  const movie = movieModel.update(req.params.id, req.body);
  if (!movie) {
    return sendError(res, 'Movie not found', 404);
  }
  return sendSuccess(res, movie, 'Movie updated');
}

function deleteMovie(req, res) {
  const deleted = movieModel.remove(req.params.id);
  if (!deleted) {
    return sendError(res, 'Movie not found', 404);
  }
  return sendSuccess(res, { id: Number(req.params.id) }, 'Movie deleted');
}

module.exports = {
  getMovies,
  getTrending,
  getUpcoming,
  getGenres,
  getMovieById,
  getRelatedMovies,
  createMovie,
  updateMovie,
  deleteMovie,
};
const favoriteModel = require('../models/favorite.model');
const movieModel = require('../models/movie.model');
const { sendSuccess, sendError } = require('../utils/apiResponse');

function resolveClientId(req) {
  return String(
    req.query.clientId ||
      (req.body && req.body.clientId) ||
      req.headers['x-client-id'] ||
      ''
  ).trim();
}

function getFavorites(req, res) {
  const clientId = resolveClientId(req);
  if (!clientId) {
    return sendError(res, 'clientId is required (query param or x-client-id header)', 400);
  }
  const favorites = favoriteModel.findFavorites(clientId, req.query.genre);
  return sendSuccess(res, favorites, 'Favorites retrieved', 200, { count: favorites.length });
}

function addFavorite(req, res) {
  const clientId = resolveClientId(req);
  const { movieId } = req.body || {};
  if (!clientId) return sendError(res, 'clientId is required', 400);

  const movie = movieModel.findById(movieId);
  if (!movie) return sendError(res, 'Movie not found', 404);

  favoriteModel.addFavorite(clientId, movie.id);
  return sendSuccess(res, { clientId, movieId: movie.id, isFavorite: true }, 'Added to favorites', 201);
}

function toggleFavorite(req, res) {
  const clientId = resolveClientId(req);
  const { movieId } = req.body || {};
  if (!clientId) return sendError(res, 'clientId is required', 400);

  const movie = movieModel.findById(movieId);
  if (!movie) return sendError(res, 'Movie not found', 404);

  const currentlyFav = favoriteModel.isFavorite(clientId, movie.id);
  if (currentlyFav) {
    favoriteModel.removeFavorite(clientId, movie.id);
    return sendSuccess(res, { clientId, movieId: movie.id, isFavorite: false }, 'Removed from favorites');
  }
  favoriteModel.addFavorite(clientId, movie.id);
  return sendSuccess(res, { clientId, movieId: movie.id, isFavorite: true }, 'Added to favorites');
}

function removeFavorite(req, res) {
  const clientId = resolveClientId(req);
  if (!clientId) return sendError(res, 'clientId is required', 400);

  favoriteModel.removeFavorite(clientId, req.params.movieId);
  return sendSuccess(res, { clientId, movieId: Number(req.params.movieId), isFavorite: false }, 'Removed from favorites');
}

function getRecentlyViewed(req, res) {
  const clientId = resolveClientId(req);
  if (!clientId) {
    return sendError(res, 'clientId is required (query param or x-client-id header)', 400);
  }
  const limit = Number(req.query.limit) || 8;
  const movies = favoriteModel.findRecentlyViewed(clientId, limit);
  return sendSuccess(res, movies, 'Recently viewed movies retrieved');
}

function recordRecentlyViewed(req, res) {
  const clientId = resolveClientId(req);
  const { movieId } = req.body || {};
  if (!clientId) return sendError(res, 'clientId is required', 400);

  const movie = movieModel.findById(movieId);
  if (!movie) return sendError(res, 'Movie not found', 404);

  favoriteModel.recordView(clientId, movie.id);
  return sendSuccess(res, { clientId, movieId: movie.id }, 'View recorded', 201);
}

module.exports = {
  getFavorites,
  addFavorite,
  toggleFavorite,
  removeFavorite,
  getRecentlyViewed,
  recordRecentlyViewed,
};
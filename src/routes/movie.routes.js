const express = require('express');
const movieController = require('../controllers/movie.controller');
const { authenticate, requireRole } = require('../middleware/auth');
const { requireFields } = require('../middleware/validate');

const router = express.Router();

// Public movie browsing routes
router.get('/', movieController.getMovies);
router.get('/trending', movieController.getTrending);
router.get('/upcoming', movieController.getUpcoming);
router.get('/genres', movieController.getGenres);
router.get('/:id/related', movieController.getRelatedMovies);
router.get('/:id', movieController.getMovieById);

// Admin-only movie management routes
router.post('/', authenticate, requireRole('admin'), requireFields(['title', 'year', 'overview']), movieController.createMovie);
router.put('/:id', authenticate, requireRole('admin'), movieController.updateMovie);
router.delete('/:id', authenticate, requireRole('admin'), movieController.deleteMovie);

module.exports = router;
const express = require('express');
const favoriteController = require('../controllers/favorite.controller');
const { requireFields } = require('../middleware/validate');

const router = express.Router();

router.get('/', favoriteController.getFavorites);
router.post('/', requireFields(['movieId']), favoriteController.addFavorite);
router.post('/toggle', requireFields(['movieId']), favoriteController.toggleFavorite);
router.get('/recently-viewed', favoriteController.getRecentlyViewed);
router.post('/recently-viewed', requireFields(['movieId']), favoriteController.recordRecentlyViewed);
router.delete('/:movieId', favoriteController.removeFavorite);

module.exports = router;
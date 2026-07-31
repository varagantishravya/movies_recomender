const express = require('express');
const { getWatchlist, addToWatchlist, removeFromWatchlist } = require('../controllers/watchlistController');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

router.get('/', authMiddleware, getWatchlist);
router.post('/add', authMiddleware, addToWatchlist);
router.post('/remove', authMiddleware, removeFromWatchlist);

module.exports = router;
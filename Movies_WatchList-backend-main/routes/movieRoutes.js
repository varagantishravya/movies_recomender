const express = require('express');
const { getMovies, addMovie, deleteMovie } = require('../controllers/movieController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

const router = express.Router();

router.get('/', getMovies);
router.post('/', authMiddleware, adminMiddleware, addMovie);
router.delete('/:id', authMiddleware, adminMiddleware, deleteMovie);

module.exports = router;
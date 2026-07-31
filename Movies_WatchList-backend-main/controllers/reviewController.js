const Movie = require('../models/Movie');

async function addReview(req, res) {
  const { movieId, text, rating } = req.body || {};
  if (!movieId || !text) {
    return res.status(400).json({ message: 'movieId and text required' });
  }
  if (rating !== undefined) {
    const n = Number(rating);
    if (!Number.isFinite(n) || n < 1 || n > 5) {
      return res.status(400).json({ message: 'rating must be between 1 and 5' });
    }
  }

  const movie = await Movie.findById(movieId);
  if (!movie) return res.status(404).json({ message: 'Movie not found' });

  movie.reviews.push({
    username: req.user.username,
    text,
    rating: rating !== undefined ? Number(rating) : undefined,
  });
  await movie.save();

  res.status(201).json({ message: 'Review added', movie });
}

module.exports = {
  addReview,
};
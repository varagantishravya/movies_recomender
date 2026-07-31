const User = require('../models/User');
const Movie = require('../models/Movie');

async function getMovies(req, res) {
  const movies = await Movie.find()
  .sort({ createdAt: -1 })
  .select("title description image createdAt");
  res.json(movies);
}

async function addMovie(req, res) {
  const { title, description = '', image = '' } = req.body || {};
  if (!title || title.trim().length < 2) {
  return res.status(400).json({
    message: "Movie title must contain at least 2 characters"
  });
}
 // Log newly added movie
  console.log(`Adding movie: ${title}`);

  const movie = await Movie.create({ title, description, image });
  res.status(201).json(movie);
}

async function deleteMovie(req, res) {
  try {
    const { id } = req.params;

    const deleted = await Movie.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Movie not found' });
    // Remove deleted movie from every user's watchlist
    await User.updateMany({}, { $pull: { watchlist: id } });

    res.json({ message: 'Movie deleted' });
  } catch (err) {
    console.error('Delete movie error:', err);
    res.status(500).json({ message: 'Failed to delete movie' });
  }
}

module.exports = {
  getMovies,
  addMovie,
  deleteMovie,
};
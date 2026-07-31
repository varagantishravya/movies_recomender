const User = require('../models/User');
const Movie = require('../models/Movie');

async function getWatchlist(req, res) {
  const user = await User.findOne({ username: req.user.username }).populate('watchlist');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user.watchlist);
}

async function addToWatchlist(req, res) {
  const { movieId } = req.body || {};
  if (!movieId) return res.status(400).json({ message: 'movieId required' });

  const movie = await Movie.findById(movieId);
  if (!movie) return res.status(404).json({ message: 'Movie not found' });

  const user = await User.findOne({ username: req.user.username });
  if (!user) return res.status(404).json({ message: 'User not found' });

  if (!user.watchlist.some(id => id.toString() === movieId)) {
    user.watchlist.push(movieId);
    await user.save();
  }

  const populated = await user.populate('watchlist');
  res.json(populated.watchlist);
}

async function removeFromWatchlist(req, res) {
  const { movieId } = req.body || {};
  if (!movieId) return res.status(400).json({ message: 'movieId required' });

  const user = await User.findOne({ username: req.user.username });
  if (!user) return res.status(404).json({ message: 'User not found' });

  user.watchlist = user.watchlist.filter(id => id.toString() !== movieId);
  await user.save();

  const populated = await user.populate('watchlist');
  res.json(populated.watchlist);
}

module.exports = {
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
};
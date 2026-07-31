const Movie = require('../models/Movie');

async function addReview(req, res) {
    try {
        const { movieId, text, rating } = req.body || {};

        if (!movieId || !text || text.trim().length < 5) {
            return res.status(400).json({
                message: "movieId and review text (minimum 5 characters) are required"
            });
        }

        if (rating !== undefined) {
            const n = Number(rating);

            if (!Number.isFinite(n) || n < 1 || n > 5) {
                return res.status(400).json({
                    message: "rating must be between 1 and 5"
                });
            }
        }

        console.log(`User ${req.user.username} is reviewing movie ${movieId}`);

        const movie = await Movie.findById(movieId);

        if (!movie)
            return res.status(404).json({
                message: "Movie not found"
            });

        movie.reviews.push({
            username: req.user.username,
            text,
            rating: rating !== undefined ? Number(rating) : undefined,
        });

        await movie.save();

        res.status(201).json({
            message: "Review added",
            movie
        });

    } catch (err) {

        console.error("Review Error:", err);

        res.status(500).json({
            message: "Failed to add review"
        });

    }
}
console.log("addReview =", typeof addReview);
module.exports = {
    addReview,
};

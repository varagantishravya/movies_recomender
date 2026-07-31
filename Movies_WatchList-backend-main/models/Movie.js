const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
  username: { type: String, required: true },
  text: { type: String, required: true },
  rating: { type: Number, min: 1, max: 5 },
  createdAt: { type: Date, default: Date.now },
});

const MovieSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    image: { type: String },
    reviews: [ReviewSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Movie', MovieSchema);
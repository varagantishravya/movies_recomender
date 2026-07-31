const express = require('express');
const authRoutes = require('./authRoutes');
const movieRoutes = require('./movieRoutes');
const reviewRoutes = require('./reviewRoutes');
const watchlistRoutes = require('./watchlistRoutes');

const router = express.Router();


router.use('/', authRoutes);               
router.use('/movies', movieRoutes);        
router.use('/reviews', reviewRoutes);      
router.use('/watchlist', watchlistRoutes); 

module.exports = router;
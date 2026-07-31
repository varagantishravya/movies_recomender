require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');

const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI;

async function start() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log(' Connected to MongoDB');

    app.listen(PORT, () => {
      console.log(` Server running at http://localhost:${PORT}`);
      
    });
  } catch (err) {
    console.error(' DB connection failed:', err.message);
    process.exit(1);
  }
}

start();
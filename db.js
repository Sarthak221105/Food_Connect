
const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URL_LOCAL);
    console.log('Successfully connected to MongoDB');
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    process.exit(1); 
  }

  // Optional: add connection event logs
  const db = mongoose.connection;
  db.on('disconnected', () => {
    console.log('MongoDB disconnected');
  });
};

module.exports = connectDB;

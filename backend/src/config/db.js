const mongoose = require('mongoose');

/**
 * Connect to MongoDB Atlas using MONGO_URI.
 * During Phase 0, skips connection gracefully if MONGO_URI is not yet configured.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri || mongoUri.includes('<username>')) {
    console.warn('MONGO_URI not configured yet. Running without database connection.');
    return false;
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;

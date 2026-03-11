/**
 * db.js – MongoDB Connection
 * Connects to MongoDB using the URI in your .env file.
 * Run MongoDB locally: mongod --dbpath /data/db
 * Or use MongoDB Atlas (free cloud): https://www.mongodb.com/atlas
 */

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/mediaidb';

    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('✅ MongoDB Connected:', mongoose.connection.host);
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    console.log('💡 Tip: Make sure MongoDB is running, or set MONGODB_URI in your .env file');
    console.log('💡 The app will continue without database features');
    // Don't exit – app can still function using in-memory storage
  }
};

module.exports = connectDB;

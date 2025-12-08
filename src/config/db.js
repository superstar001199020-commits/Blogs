const mongoose = require("mongoose");
const config = require("./index");

const connectDB = async () => {
  try {
    // Set connection options for better stability
    const options = {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
      socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
      maxPoolSize: 10, // Maintain up to 10 socket connections
      minPoolSize: 2, // Maintain at least 2 socket connections
    };
    
    // Disable mongoose buffering (set on mongoose, not in connection options)
    mongoose.set('bufferCommands', false);

    await mongoose.connect(config.mongoURI, options);
    console.log("MongoDB connected successfully");
    
    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err);
    });
    
    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected');
    });
    
    mongoose.connection.on('reconnected', () => {
      console.log('MongoDB reconnected');
    });
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    // Don't exit immediately, let the process handle it
    throw error;
  }
};

module.exports = connectDB;

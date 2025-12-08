const config = require('./src/config');
const createApp = require('./src/app');
const connectDB = require('./src/config/db');

const app = createApp();

// Prefer Fly's PORT env var but fall back to our config/default
const PORT = process.env.PORT || config.port || 4000;

let server;

const start = async () => {
  try {
    // Start the server first so it can respond to health checks
    server = app.listen(PORT, '0.0.0.0', () => {
      console.log(
        `Server listening on port ${PORT} (bound to 0.0.0.0, env: ${config.nodeEnv})`
      );
    });
    
    // Connect to MongoDB in the background (non-blocking)
    // This allows the server to start even if MongoDB is temporarily unavailable
    (async () => {
      try {
        await connectDB();
        console.log('MongoDB connected successfully');
      } catch (error) {
        console.error('MongoDB connection failed:', error.message);
        console.error('Server is running but database operations will fail until MongoDB is available');
        console.error('Make sure MONGO_URI secret is set: flyctl secrets set MONGO_URI="your-connection-string"');
        // Don't exit - allow server to run and retry connection later
      }
    })();
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Graceful shutdown handling
const shutdown = async (signal) => {
  console.log(`${signal} received. Starting graceful shutdown...`);
  
  if (server) {
    server.close(async () => {
      console.log('HTTP server closed');
      
      // Close MongoDB connection
      const mongoose = require('mongoose');
      if (mongoose.connection.readyState === 1) {
        await mongoose.connection.close();
        console.log('MongoDB connection closed');
      }
      
      process.exit(0);
    });
  } else {
    // Close MongoDB connection even if server wasn't started
    const mongoose = require('mongoose');
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
      console.log('MongoDB connection closed');
    }
    process.exit(0);
  }
  
  // Force shutdown after 10 seconds
  setTimeout(() => {
    console.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

// Handle shutdown signals
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  shutdown('uncaughtException');
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  shutdown('unhandledRejection');
});

start();

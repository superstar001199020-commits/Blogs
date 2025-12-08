const config = require('./src/config');
const createApp = require('./src/app');
const connectDB = require('./src/config/db');
const app = createApp();

// Prefer Fly's PORT env var but fall back to our config/default
const PORT = process.env.PORT || config.port || 4000;

const start = async () => {
  try {
    // Connect to MongoDB before starting the server
    await connectDB();
    
    app.listen(PORT, '0.0.0.0', () => {
      console.log(
        `Server listening on port ${PORT} (bound to 0.0.0.0, env: ${config.nodeEnv})`
      );
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

start();

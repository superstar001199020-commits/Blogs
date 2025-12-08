const express = require("express");
const cors = require("cors");

function createApp() {
  const app = express();

  // Global middleware
  app.use(cors());
  app.use(express.json());

  // Mount all API routes
  const routes = require("./routes");
  app.use("/api", routes);

  // Test route
  app.get("/", (req, res) => {
    res.send("API is running...");
  });

  // Health check endpoint for Fly.io
  app.get("/health", (req, res) => {
    const mongoose = require('mongoose');
    const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
    
    res.status(200).json({ 
      status: "ok", 
      timestamp: new Date().toISOString(),
      database: dbStatus,
      port: process.env.PORT || 4000
    });
  });

  return app;
}

module.exports = createApp;

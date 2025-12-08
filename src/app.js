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
    res.json({ 
      message: "API is running...",
      version: "1.0.0",
      endpoints: {
        blogs: "/api/blogs",
        writers: "/api/writers",
        health: "/health"
      }
    });
  });

  // Health check endpoint
  app.get("/health", (req, res) => {
    res.status(200).json({ 
      status: "ok", 
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || "development"
    });
  });

  // Error handling middleware
  const errorHandler = require("./middlewares/errorhandler");
  app.use(errorHandler);

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({ 
      error: "Not Found",
      message: `Cannot ${req.method} ${req.path}`
    });
  });

  return app;
}

module.exports = createApp;

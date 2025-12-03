import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import { connectToDatabase } from "./config/database.js";
import config from "./config/index.js";

// Import routes
import authRoutes from "./routes/auth.routes.js";
import customerRoutes from "./routes/customer.routes.js";
import orderRoutes from "./routes/order.routes.js";

// Import middleware
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

dotenv.config();

const app = express();
const PORT = config.port;

// --- FIXED CORS CONFIGURATION ---
app.use(
  cors({
    // Uses the value from .env or defaults to localhost:5173
    origin: config.corsOrigin || "http://localhost:5173",
    credentials: true, // Crucial: allows cookies (tokens) to be sent/received
    // Explicitly allow these headers to prevent preflight errors
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
    // Explicitly allow these methods
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  })
);

// Debugging line to verify the origin matches your frontend URL
console.log(
  "CORS Origin Configured for:",
  config.corsOrigin || "http://localhost:5173"
);

// Standard Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser()); // Parse cookies

// Health check endpoints
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Blataditz Retail API is running",
    version: "1.0.0",
  });
});

app.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "Server is healthy",
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/orders", orderRoutes);

// Error handling middleware (must be last)
app.use(notFoundHandler);
app.use(errorHandler);

// Connect to database and start server
connectToDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
    console.log(`Environment: ${config.nodeEnv}`);
  });
});

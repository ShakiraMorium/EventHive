import express from "express";

import authRoutes from "./modules/auth/auth.route.js";
import eventRoutes from "./modules/events/event.route.js";
import bookingRoutes from "./modules/bookings/booking.route.js";

import { env } from "./config/env.js";
import { initDB, pool } from "./config/db.js";

const app = express();

// ========================================
// MIDDLEWARE
// ========================================

// Parse JSON requests
app.use(express.json());

// Parse URL-encoded requests
app.use(express.urlencoded({ extended: true }));

// ========================================
// ROUTES
// ========================================

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/events", eventRoutes);
app.use("/api/v1/bookings", bookingRoutes);

// ========================================
// START SERVER
// ========================================

const startServer = async (): Promise<void> => {
  try {
    // 1. Initialize database
    await initDB();

    // 2. Start Express server
    const server = app.listen(env.PORT, () => {
      console.log(
        `EventHive server running on http://localhost: ${env.PORT}`
      );
    });

    // ========================================
    // GRACEFUL SHUTDOWN
    // ========================================

    const shutdown = async () => {
      console.log("Shutting down EventHive...");

      server.close(async (error) => {
        if (error) {
          console.error("Server shutdown error:", error);
          process.exit(1);
        }

        try {
          await pool.end();

          console.log("Database connection closed");

          process.exit(0);
        } catch (error) {
          console.error("Database shutdown error:", error);

          process.exit(1);
        }
      });
    };

    // Listen for termination signals
    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);

  } catch (error) {
    console.error("Failed to start EventHive:", error);

    await pool.end();

    process.exit(1);
  }
};

// ========================================
// EXECUTE SERVER
// ========================================

startServer();
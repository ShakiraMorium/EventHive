import app from "./app.js";

import { env } from "./config/env.js";
import { initDB, pool } from "./config/db.js";

const startServer = async (): Promise<void> => {
  try {
    // Initialize database
    await initDB();

    // Start local Express server
    const server = app.listen(env.PORT, () => {
      console.log(
        `EventHive server running on http://localhost:${env.PORT}`
      );
    });

    // Graceful shutdown
    const shutdown = async () => {
      console.log("Shutting down EventHive...");

      server.closeIdleConnections?.();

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

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);

  } catch (error) {
    console.error("Failed to start EventHive:", error);

    await pool.end();

    process.exit(1);
  }
};

if (!process.env.VERCEL) {
  startServer();
}

export default app;
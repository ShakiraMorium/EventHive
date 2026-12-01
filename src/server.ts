import app from "./app.js";

import { env } from "./config/env.js";

import {
  initDB,
  pool,
} from "./config/db.js";


const startServer = async (): Promise<void> => {

  try {

    // Step 1: Initialize PostgreSQL

    await initDB();


    // Step 2: Start Express Server

    const server = app.listen(
      env.PORT,
      () => {

        console.log(
          `EventHive server running on http://localhost:${env.PORT}`
        );

      }
    );


    // Step 3: Graceful Shutdown

    const shutdown = async () => {

      console.log("Shutting down EventHive...");

      server.close(async () => {

        try {

          await pool.end();

          console.log("Database connection closed");

          process.exit(0);

        } catch (error) {

          console.error("Shutdown error:", error);

          process.exit(1);

        }

      });

    };


    process.on("SIGINT", shutdown);

    process.on("SIGTERM", shutdown);


  } catch (error) {

    console.error(
      "Failed to start EventHive:",
      error
    );

    await pool.end();

    process.exit(1);

  }

};


startServer();
import { Pool } from "pg";
import { env } from "./env.js";

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
});

pool.on("connect", () => {
  console.log("PostgreSQL connected successfully");
});

pool.on("error", (error: Error) => {
  console.error("Unexpected database error:", error.message);
});

const initializeDB = async (): Promise<void> => {
  try {
    // 1. Users table

    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,

        name VARCHAR(150) NOT NULL,

        email VARCHAR(255) UNIQUE NOT NULL,

        password VARCHAR(255) NOT NULL,

        role VARCHAR(20) NOT NULL DEFAULT 'attendee',

        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

        CONSTRAINT users_role_check
        CHECK (role IN ('attendee', 'organizer'))
      );
    `);

    // 2. Events table

    await pool.query(`
      CREATE TABLE IF NOT EXISTS events (
        id SERIAL PRIMARY KEY,

        title VARCHAR(255) NOT NULL,

        description TEXT NOT NULL,

        category VARCHAR(100) NOT NULL,

        date TIMESTAMPTZ NOT NULL,

        location VARCHAR(255) NOT NULL,

        total_seats INTEGER NOT NULL,

        available_seats INTEGER NOT NULL,

        price NUMERIC(10, 2) NOT NULL,

        organizer_id INTEGER NOT NULL,

        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

        CONSTRAINT events_total_seats_check
        CHECK (total_seats > 0),

        CONSTRAINT events_available_seats_check
        CHECK (
          available_seats >= 0
          AND available_seats <= total_seats
        ),

        CONSTRAINT events_price_check
        CHECK (price >= 0),

        CONSTRAINT events_organizer_fk
        FOREIGN KEY (organizer_id)
        REFERENCES users(id)
      );
    `);

    // 3. Bookings table

    await pool.query(`
      CREATE TABLE IF NOT EXISTS bookings (
        id SERIAL PRIMARY KEY,

        event_id INTEGER NOT NULL,

        attendee_id INTEGER NOT NULL,

        tickets_booked INTEGER NOT NULL,

        total_price NUMERIC(10, 2) NOT NULL,

        status VARCHAR(20) NOT NULL DEFAULT 'confirmed',

        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

        CONSTRAINT bookings_tickets_check
        CHECK (tickets_booked > 0),

        CONSTRAINT bookings_price_check
        CHECK (total_price >= 0),

        CONSTRAINT bookings_status_check
        CHECK (status IN ('confirmed', 'cancelled')),

        CONSTRAINT bookings_event_fk
        FOREIGN KEY (event_id)
        REFERENCES events(id)
        ON DELETE CASCADE,

        CONSTRAINT bookings_attendee_fk
        FOREIGN KEY (attendee_id)
        REFERENCES users(id)
      );
    `);

    // 4. Useful indexes

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_events_organizer
      ON events(organizer_id);
    `);

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_events_created_at
      ON events(created_at DESC);
    `);

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_bookings_attendee
      ON bookings(attendee_id);
    `);

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_bookings_event_status
      ON bookings(event_id, status);
    `);

    // 5. Automatic updated_at function

    await pool.query(`
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `);

    // 6. Users timestamp trigger

    await pool.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_trigger WHERE tgname = 'users_updated_at_trigger'
        ) THEN
          CREATE TRIGGER users_updated_at_trigger
          BEFORE UPDATE ON users
          FOR EACH ROW
          EXECUTE FUNCTION update_updated_at_column();
        END IF;
      END $$;
    `);

    // 7. Events timestamp trigger

    await pool.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_trigger WHERE tgname = 'events_updated_at_trigger'
        ) THEN
          CREATE TRIGGER events_updated_at_trigger
          BEFORE UPDATE ON events
          FOR EACH ROW
          EXECUTE FUNCTION update_updated_at_column();
        END IF;
      END $$;
    `);

    // 8. Bookings timestamp trigger

    await pool.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_trigger WHERE tgname = 'bookings_updated_at_trigger'
        ) THEN
          CREATE TRIGGER bookings_updated_at_trigger
          BEFORE UPDATE ON bookings
          FOR EACH ROW
          EXECUTE FUNCTION update_updated_at_column();
        END IF;
      END $$;
    `);

    console.log("EventHive database initialized successfully");

  } catch (error) {
    console.error("Database initialization failed:", error);
    throw error;
  }
};
let initializationPromise: Promise<void> | null = null;

export const initDB = (): Promise<void> => {
  if (!initializationPromise) {
    initializationPromise = initializeDB().catch((error) => {
      initializationPromise = null;
      throw error;
    });
  }

  return initializationPromise;
};
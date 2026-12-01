import { pool } from "./db";

const createTableQuery = `
    CREATE TABLE IF NOT EXISTS users (
        id          SERIAL PRIMARY KEY,
        name        VARCHAR(255) NOT NULL,
        email       VARCHAR(255) NOT NULL UNIQUE,
        password    VARCHAR(255) NOT NULL,
        role        VARCHAR(20)  NOT NULL DEFAULT 'attendee'
        CONSTRAINT users_role_check CHECK (role IN ('attendee', 'organizer')),
        created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
        updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

    CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_idx ON users (LOWER(email));

    CREATE TABLE IF NOT EXISTS events (
        id   SERIAL PRIMARY KEY,
        title  VARCHAR(255)  NOT NULL,
        description  TEXT  NOT NULL,
        category VARCHAR(100)  NOT NULL,
        date TIMESTAMPTZ   NOT NULL,
        location VARCHAR(255)  NOT NULL,
        total_seats INTEGER  NOT NULL CONSTRAINT events_total_seats_check CHECK (total_seats > 0),
        available_seats  INTEGER NOT NULL CONSTRAINT events_available_seats_check CHECK (available_seats >= 0),
        price  NUMERIC(10,2) NOT NULL CONSTRAINT events_price_check CHECK (price >= 0),
        organizer_id  INTEGER  NOT NULL REFERENCES users(id),
        created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
        updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
        CONSTRAINT events_available_lte_total CHECK (available_seats <= total_seats)
);

    CREATE INDEX IF NOT EXISTS events_organizer_id_idx ON events (organizer_id);

    CREATE INDEX IF NOT EXISTS events_created_at_idx ON events (created_at DESC);

    CREATE TABLE IF NOT EXISTS bookings (
        id  SERIAL PRIMARY KEY,
        event_id  INTEGER  NOT NULL REFERENCES events(id) ON DELETE CASCADE,
        attendee_id  INTEGER  NOT NULL REFERENCES users(id),
        tickets_booked  INTEGER  NOT NULL CONSTRAINT bookings_tickets_check CHECK (tickets_booked > 0),
        total_price  NUMERIC(20,2) NOT NULL CONSTRAINT bookings_total_price_check CHECK (total_price >= 0),
        status  VARCHAR(20) NOT NULL DEFAULT 'confirmed'
        CONSTRAINT bookings_status_check CHECK (status IN ('confirmed', 'cancelled'created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
        updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

    CREATE INDEX IF NOT EXISTS bookings_attendee_id_idx ON bookings (attendee_id);
    CREATE INDEX IF NOT EXISTS bookings_event_id_idx ON bookings (event_id);

`;
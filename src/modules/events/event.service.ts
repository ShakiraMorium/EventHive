import { pool } from "../../config/db.js";

import { AppError } from "../../utils/app.error.js";

interface ICreateEvent {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  price: number;
}

interface IUpdateEvent {
  title?: string;
  description?: string;
  category?: string;
  date?: string;
  location?: string;
  total_seats?: number;
  price?: number;
}


// 1. CREATE EVENT

export const createEvent = async (
  payload: ICreateEvent,
  organizerId: number
) => {

  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
  } = payload;

  const result = await pool.query(
    `
    INSERT INTO events (
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id
    )

    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)

    RETURNING *
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizerId,
    ]
  );

  return result.rows[0];

};


// 2. GET ALL EVENTS + SEARCH

export const getAllEvents = async (
  search?: string
) => {

  if (search !== undefined) {

    const result = await pool.query(
      `
      SELECT *
      FROM events

      WHERE
        title ILIKE $1
        OR description ILIKE $1

      ORDER BY created_at DESC
      `,
      [`%${search}%`]
    );

    return result.rows;

  }

  const result = await pool.query(
    `
    SELECT *
    FROM events
    ORDER BY created_at DESC
    `
  );

  return result.rows;

};


// 3. GET SINGLE EVENT

export const getSingleEvent = async (
  id: number
) => {

  const result = await pool.query(
    `
    SELECT

      e.*,

      json_build_object(
        'id', u.id,
        'name', u.name,
        'email', u.email
      ) AS organizer

    FROM events e

    INNER JOIN users u
      ON e.organizer_id = u.id

    WHERE e.id = $1
    `,
    [id]
  );

  if (result.rows.length === 0) {

    throw new AppError(
      404,
      "Event not found"
    );

  }

  return result.rows[0];

};


// 4. UPDATE EVENT

export const updateEvent = async (
  id: number,
  organizerId: number,
  payload: IUpdateEvent
) => {

  const client = await pool.connect();

  try {

    await client.query("BEGIN");

    // Step 1: Find event and lock its row

    const eventResult = await client.query(
      `
      SELECT *
      FROM events
      WHERE id = $1
      FOR UPDATE
      `,
      [id]
    );

    if (eventResult.rows.length === 0) {

      throw new AppError(
        404,
        "Event not found"
      );

    }

    const event = eventResult.rows[0];

    // Step 2: Check ownership

    if (event.organizer_id !== organizerId) {

      throw new AppError(
        403,
        "You can only update your own events"
      );

    }

    // Step 3: Calculate sold tickets if total_seats changes

    let newAvailableSeats: number | undefined;

    if (payload.total_seats !== undefined) {

      const soldResult = await client.query(
        `
        SELECT COALESCE(
          SUM(tickets_booked),
          0
        ) AS sold

        FROM bookings

        WHERE event_id = $1
        AND status = 'confirmed'
        `,
        [id]
      );

      const sold = Number(soldResult.rows[0].sold);

      if (payload.total_seats < sold) {

        throw new AppError(
          400,
          "Total seats cannot be lower than confirmed tickets sold"
        );

      }

      newAvailableSeats = payload.total_seats - sold;

    }

    // Step 4: Build a safe dynamic UPDATE query

    const allowedFields = [
      "title",
      "description",
      "category",
      "date",
      "location",
      "total_seats",
      "price",
    ] as const;

    const values: unknown[] = [];

    const setClauses: string[] = [];

    for (const field of allowedFields) {

      const value = payload[field];

      if (value !== undefined) {

        values.push(value);

        setClauses.push(
          `${field} = $${values.length}`
        );

      }

    }

    // Update available seats when total seats changes

    if (newAvailableSeats !== undefined) {

      values.push(newAvailableSeats);

      setClauses.push(
        `available_seats = $${values.length}`
      );

    }

    values.push(id);

    // Step 5: Execute UPDATE

    const updateResult = await client.query(
      `
      UPDATE events

      SET ${setClauses.join(", ")}

      WHERE id = $${values.length}

      RETURNING *
      `,
      values
    );

    await client.query("COMMIT");

    return updateResult.rows[0];

  } catch (error) {

    await client.query("ROLLBACK");

    throw error;

  } finally {

    client.release();

  }

};


// 5. DELETE EVENT

export const deleteEvent = async (
  id: number,
  organizerId: number
): Promise<void> => {

  const client = await pool.connect();

  try {

    await client.query("BEGIN");

    // Step 1: Find and lock event

    const eventResult = await client.query(
      `
      SELECT *
      FROM events
      WHERE id = $1
      FOR UPDATE
      `,
      [id]
    );

    if (eventResult.rows.length === 0) {

      throw new AppError(
        404,
        "Event not found"
      );

    }

    const event = eventResult.rows[0];

    // Step 2: Verify ownership

    if (event.organizer_id !== organizerId) {

      throw new AppError(
        403,
        "You can only delete your own events"
      );

    }

    // Step 3: Check confirmed bookings

    const bookingResult = await client.query(
      `
      SELECT id

      FROM bookings

      WHERE event_id = $1
      AND status = 'confirmed'

      LIMIT 1
      `,
      [id]
    );

    if (bookingResult.rows.length > 0) {

      throw new AppError(
        400,
        "Cannot delete event with confirmed bookings"
      );

    }

    // Step 4: Delete event

    await client.query(
      `
      DELETE FROM events
      WHERE id = $1
      `,
      [id]
    );

    await client.query("COMMIT");

  } catch (error) {

    await client.query("ROLLBACK");

    throw error;

  } finally {

    client.release();

  }

};
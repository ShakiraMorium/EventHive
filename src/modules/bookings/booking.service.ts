import { pool } from "../../config/db.js";

import { AppError } from "../../utils/app.error.js";


// CREATE BOOKING

export const createBooking = async (
  eventId: number,
  attendeeId: number,
  ticketsBooked: number
) => {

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
      [eventId]
    );

    if (eventResult.rows.length === 0) {

      throw new AppError(
        404,
        "Event not found"
      );

    }

    const event = eventResult.rows[0];

    // Step 2: Prevent organizer from booking own event

    if (event.organizer_id === attendeeId) {

      throw new AppError(
        403,
        "Organizers cannot book their own events"
      );

    }

    // Step 3: Check event date

    if (new Date(event.date).getTime() <= Date.now()) {

      throw new AppError(
        400,
        "Cannot book tickets for an event that has already passed"
      );

    }

    // Step 4: Check available seats

    if (event.available_seats < ticketsBooked) {

      throw new AppError(
        400,
        "Insufficient available seats for this event"
      );

    }

    // Step 5: Decrease available seats

    const seatResult = await client.query(
      `
      UPDATE events

      SET available_seats = available_seats - $1

      WHERE id = $2
      AND available_seats >= $1

      RETURNING available_seats
      `,
      [
        ticketsBooked,
        eventId,
      ]
    );

    if (seatResult.rows.length === 0) {

      throw new AppError(
        400,
        "Insufficient available seats for this event"
      );

    }

    // Step 6: Calculate price and create booking

    const bookingResult = await client.query(
      `
      INSERT INTO bookings (
        event_id,
        attendee_id,
        tickets_booked,
        total_price,
        status
      )

      VALUES (
        $1,
        $2,
        $3,
        ($4::numeric * $3)::numeric(10, 2),
        'confirmed'
      )

      RETURNING *
      `,
      [
        eventId,
        attendeeId,
        ticketsBooked,
        event.price,
      ]
    );

    // Step 7: Commit transaction

    await client.query("COMMIT");

    return bookingResult.rows[0];

  } catch (error) {

    await client.query("ROLLBACK");

    throw error;

  } finally {

    client.release();

  }

};


// 2. GET USER BOOKINGS

export const getUserBookings = async (
  attendeeId: number
) => {

  const result = await pool.query(
    `
    SELECT

      b.id,

      json_build_object(
        'id', e.id,
        'title', e.title,
        'date', e.date,
        'location', e.location
      ) AS event,

      b.tickets_booked,

      b.total_price,

      b.status,

      b.created_at

    FROM bookings b

    INNER JOIN events e
      ON b.event_id = e.id

    WHERE b.attendee_id = $1

    ORDER BY b.created_at DESC
    `,
    [attendeeId]
  );

  return result.rows;

};


// 3. CANCEL BOOKING

export const cancelBooking = async (
  bookingId: number,
  attendeeId: number
) => {

  const client = await pool.connect();

  try {

    await client.query("BEGIN");

    // Step 1: Find booking's event ID

    const initialBooking = await client.query(
      `
      SELECT event_id

      FROM bookings

      WHERE id = $1
      `,
      [bookingId]
    );

    if (initialBooking.rows.length === 0) {

      throw new AppError(
        404,
        "Booking not found"
      );

    }

    const eventId = initialBooking.rows[0].event_id;

    // Step 2: Lock event first

    const eventResult = await client.query(
      `
      SELECT *
      FROM events
      WHERE id = $1
      FOR UPDATE
      `,
      [eventId]
    );

    if (eventResult.rows.length === 0) {

      throw new AppError(
        404,
        "Booking not found"
      );

    }

    const event = eventResult.rows[0];

    // Step 3: Lock booking

    const bookingResult = await client.query(
      `
      SELECT *
      FROM bookings
      WHERE id = $1
      FOR UPDATE
      `,
      [bookingId]
    );

    if (bookingResult.rows.length === 0) {

      throw new AppError(
        404,
        "Booking not found"
      );

    }

    const booking = bookingResult.rows[0];

    // Step 4: Check ownership

    if (booking.attendee_id !== attendeeId) {

      throw new AppError(
        403,
        "You cannot cancel another user's booking"
      );

    }

    // Step 5: Check booking status

    if (booking.status === "cancelled") {

      throw new AppError(
        409,
        "Booking has already been cancelled"
      );

    }

    // Step 6: Check event date

    if (new Date(event.date).getTime() <= Date.now()) {

      throw new AppError(
        400,
        "Cannot cancel booking after the event has started"
      );

    }

    // Step 7: Cancel booking

    const cancelledBooking = await client.query(
      `
      UPDATE bookings

      SET status = 'cancelled'

      WHERE id = $1

      RETURNING *
      `,
      [bookingId]
    );

    // Step 8: Restore available seats

    await client.query(
      `
      UPDATE events

      SET available_seats = LEAST(
        total_seats,
        available_seats + $1
      )

      WHERE id = $2
      `,
      [
        booking.tickets_booked,
        eventId,
      ]
    );

    // Step 9: Commit transaction

    await client.query("COMMIT");

    return cancelledBooking.rows[0];

  } catch (error) {

    await client.query("ROLLBACK");

    throw error;

  } finally {

    client.release();

  }

};
import type {
  Request,
  Response,
} from "express";

import {
  createBooking,
  getUserBookings,
  cancelBooking,
} from "./booking.service.js";

import { asyncHandler } from "../../utils/asyncHandler.js";

import { AppError } from "../../utils/app.error.js";


// CREATE BOOKING

export const createBookingController = asyncHandler(
  async (req: Request, res: Response) => {

    const {
      event_id,
      tickets_booked,
    } = req.body;

    const attendeeId = req.user!.id;

    const result = await createBooking(
      event_id,
      attendeeId,
      tickets_booked
    );

    res.status(201).json({

      success: true,

      message: "Tickets booked successfully",

      data: result,

    });

  }
);


// GET USER BOOKINGS

export const getUserBookingsController = asyncHandler(
  async (req: Request, res: Response) => {

    const attendeeId = req.user!.id;

    const result = await getUserBookings(attendeeId);

    res.status(200).json({

      success: true,

      message: "Bookings retrieved successfully",

      data: result,

    });

  }
);


// CANCEL BOOKING

export const cancelBookingController = asyncHandler(
  async (req: Request, res: Response) => {

    const bookingId = Number(req.params.id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {

      throw new AppError(
        400,
        "Invalid booking ID"
      );

    }

    const attendeeId = req.user!.id;

    const result = await cancelBooking(
      bookingId,
      attendeeId
    );

    res.status(200).json({

      success: true,

      message: "Booking cancelled successfully",

      data: result,

    });

  }
);
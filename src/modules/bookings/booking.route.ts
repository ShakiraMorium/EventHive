import { Router } from "express";

import { auth, authenticate } from "../../middleware/auth.middleware.js";

import { validate } from "../../middleware/validate.middleware.js";

import {
  createBookingSchema,
  cancelBookingSchema,
} from "./booking.validation.js";

import {
  createBookingController,
  getUserBookingsController,
  cancelBookingController,
} from "./booking.controller.js";

const router = Router();


// 1. BOOK EVENT TICKETS

router.post(
  "/",
  auth("attendee", "organizer"),
  validate(createBookingSchema),
  createBookingController
);


// 2. GET USER BOOKINGS

router.get(
  "/",
  authenticate,
  getUserBookingsController
);


// 3. CANCEL BOOKING

router.patch(
  "/:id/cancel",
  auth("attendee", "organizer"),
  validate(cancelBookingSchema),
  cancelBookingController
);


export default router;
import { Router } from "express";

import {
  signupController,
  loginController,
} from "./auth.controller.js";

import {
  signupSchema,
  loginSchema,
} from "./auth.validation.js";

import { validate } from "../../middleware/validate.middleware.js";
import { auth } from "../../middleware/auth.middleware.js";
import { cancelBookingSchema, createBookingSchema } from "../bookings/booking.validation.js";
import { cancelBookingController, createBookingController, getUserBookingsController } from "../bookings/booking.controller.js";

const router = Router();


// POST /api/v1/auth/signup

router.post(
  "/signup",
  validate(signupSchema),
  signupController
);


// POST /api/v1/auth/login

router.post(
  "/login",
  validate(loginSchema),
  loginController
);

// post
router.post(
  "/",
  auth("attendee", "organizer"),
  validate(createBookingSchema),
  createBookingController
);
// user booking
router.get(
  "/",
  auth(),
  getUserBookingsController
);

// patch cancel booking
router.patch(
  "/:id/cancel",
  auth("attendee", "organizer"),
  validate(cancelBookingSchema),
  cancelBookingController
);


export default router;
import { Router } from "express";

import { auth } from "../../middleware/auth.middleware.js";

import { validate } from "../../middleware/validate.middleware.js";

import {
  createEventSchema,
  eventIdSchema,
  updateEventSchema,
  searchEventSchema,
} from "./event.validation.js";

import {
  createEventController,
  getAllEventsController,
  getSingleEventController,
  updateEventController,
  deleteEventController,
} from "./event.controller.js";

const router = Router();


// 1. CREATE EVENT

router.post(
  "/",
  auth("organizer"),
  validate(createEventSchema),
  createEventController
);


// 2. GET ALL EVENTS

router.get(
  "/",
  validate(searchEventSchema),
  getAllEventsController
);


// 3. GET SINGLE EVENT

router.get(
  "/:id",
  validate(eventIdSchema),
  getSingleEventController
);


// 4. UPDATE EVENT

router.patch(
  "/:id",
  auth("organizer"),
  validate(updateEventSchema),
  updateEventController
);


// 5. DELETE EVENT

router.delete(
  "/:id",
  auth("organizer"),
  validate(eventIdSchema),
  deleteEventController
);


export default router;
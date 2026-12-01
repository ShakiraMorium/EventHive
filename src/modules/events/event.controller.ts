import type {
  Request,
  Response,
} from "express";

import {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
} from "./event.service.js";

import { asyncHandler } from "../../utils/asyncHandler.js";

import { AppError } from "../../utils/app.error.js";


// CREATE EVENT

export const createEventController = asyncHandler(
  async (req: Request, res: Response) => {

    const organizerId = req.user!.id;

    const result = await createEvent(
      req.body,
      organizerId
    );

    res.status(201).json({

      success: true,

      message: "Event created successfully",

      data: result,

    });

  }
);


// GET ALL EVENTS

export const getAllEventsController = asyncHandler(
  async (req: Request, res: Response) => {

    const search = req.query.search as string | undefined;

    const result = await getAllEvents(search);

    res.status(200).json({

      success: true,

      message: "Events retrieved successfully",

      data: result,

    });

  }
);


// GET SINGLE EVENT

export const getSingleEventController = asyncHandler(
  async (req: Request, res: Response) => {

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {

      throw new AppError(
        400,
        "Invalid event ID"
      );

    }

    const result = await getSingleEvent(id);

    res.status(200).json({

      success: true,

      message: "Event retrieved successfully",

      data: result,

    });

  }
);


// UPDATE EVENT

export const updateEventController = asyncHandler(
  async (req: Request, res: Response) => {

    const id = Number(req.params.id);

    const organizerId = req.user!.id;

    const result = await updateEvent(
      id,
      organizerId,
      req.body
    );

    res.status(200).json({

      success: true,

      message: "Event updated successfully",

      data: result,

    });

  }
);


// DELETE EVENT

export const deleteEventController = asyncHandler(
  async (req: Request, res: Response) => {

    const id = Number(req.params.id);

    const organizerId = req.user!.id;

    await deleteEvent(
      id,
      organizerId
    );

    res.status(200).json({

      success: true,

      message: "Event deleted successfully",

      data: null,

    });

  }
);
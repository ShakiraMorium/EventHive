import { z } from "zod";


// CREATE BOOKING VALIDATION

export const createBookingSchema = z.object({

  body: z.object({

    event_id: z.number()
      .int()
      .positive("Invalid event ID"),

    tickets_booked: z.number()
      .int()
      .positive("Must book at least one ticket"),

  }).strict(),

});


// CANCEL BOOKING VALIDATION

export const cancelBookingSchema = z.object({

  params: z.object({

    id: z.coerce.number()
      .int()
      .positive("Invalid booking ID"),

  }),

});
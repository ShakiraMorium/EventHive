import { z } from "zod";

// CREATE EVENT VALIDATION

export const createEventSchema = z.object({

  body: z.object({

    title: z.string()
      .trim()
      .min(1, "Event title is required"),

    description: z.string()
      .trim()
      .min(1, "Description is required"),

    category: z.string()
      .trim()
      .min(1, "Category is required"),

    date: z.string()
      .datetime({
        message: "Invalid event date",
      }),

    location: z.string()
      .trim()
      .min(1, "Location is required"),

    total_seats: z.number()
      .int()
      .positive("Total seats must be greater than zero"),

    price: z.number()
      .nonnegative("Price cannot be negative"),

  }).strict(),

});


// GET SINGLE EVENT ID VALIDATION

export const eventIdSchema = z.object({

  params: z.object({

    id: z.coerce.number()
      .int()
      .positive("Invalid event ID"),

  }),

});


// UPDATE EVENT VALIDATION

export const updateEventSchema = z.object({

  params: z.object({

    id: z.coerce.number()
      .int()
      .positive("Invalid event ID"),

  }),

  body: z.object({

    title: z.string()
      .trim()
      .min(1)
      .optional(),

    description: z.string()
      .trim()
      .min(1)
      .optional(),

    category: z.string()
      .trim()
      .min(1)
      .optional(),

    date: z.string()
      .datetime()
      .optional(),

    location: z.string()
      .trim()
      .min(1)
      .optional(),

    total_seats: z.number()
      .int()
      .positive()
      .optional(),

    price: z.number()
      .nonnegative()
      .optional(),

  })
    .strict()
    .refine(
      (data) => Object.keys(data).length > 0,
      {
        message: "At least one field is required",
      }
    ),

});


// SEARCH VALIDATION

export const searchEventSchema = z.object({

  query: z.object({

    search: z.string().optional(),

  }),

});
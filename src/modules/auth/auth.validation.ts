import { z } from "zod";

export const signupSchema = z.object({

  body: z.object({

    name: z.string()
      .trim()
      .min(1, "Name is required")
      .max(150),

    email: z.string()
      .trim()
      .email("Invalid email address"),

    password: z.string()
      .min(8, "Password must contain at least 8 characters"),

    role: z.enum(["attendee", "organizer"])
      .optional(),

  }).strict(),

});

export const loginSchema = z.object({

  body: z.object({

    email: z.string()
      .trim()
      .email("Invalid email address"),

    password: z.string()
      .min(1, "Password is required"),

  }).strict(),

});
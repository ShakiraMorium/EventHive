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

export default router;
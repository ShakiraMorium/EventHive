import { Router } from "express";
import { validate } from "../../middleware/validate.middleware.js";
import { loginController, signupController } from "./auth.controller.js";
import { loginSchema, signupSchema } from "./auth.validation.js";

const router = Router();

// POST /api/v1/auth/signup
router.post("/signup", validate(signupSchema), signupController);

// POST /api/v1/auth/login
router.post("/login", validate(loginSchema), loginController);

export default router;

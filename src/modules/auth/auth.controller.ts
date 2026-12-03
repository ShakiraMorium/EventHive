import type { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { authService } from "./auth.service.js";

export const signupController = asyncHandler(
  async (req: Request, res: Response) => {
    const result = await authService.register(req.body);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: result,
    });
  }
);

export const loginController = asyncHandler(
  async (req: Request, res: Response) => {
    const { email, password } = req.body;

    const result = await authService.login(email, password);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  }
);

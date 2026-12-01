import type {
  Request,
  Response,
} from "express";

import {
  signupUser,
  loginUser,
} from "./auth.service.js";

import { asyncHandler } from "../../utils/asyncHandler.js";


// SIGNUP CONTROLLER

export const signupController = asyncHandler(
  async (req: Request, res: Response) => {

    const result = await signupUser(req.body);

    res.status(201).json({

      success: true,

      message: "User registered successfully",

      data: result,

    });

  }
);


// LOGIN CONTROLLER

export const loginController = asyncHandler(
  async (req: Request, res: Response) => {

    const result = await loginUser(req.body);

    res.status(200).json({

      success: true,

      message: "Login successful",

      data: result,

    });

  }
);
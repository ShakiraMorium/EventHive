import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";

import cors from "cors";

// Import routes

import authRoutes from "./modules/auth/auth.route.js";

import eventRoutes from "./modules/events/event.route.js";

import bookingRoutes from "./modules/bookings/booking.route.js";
import { initDB } from "./config/db.js";
// Import error handler

import { globalErrorHandler } from "./middleware/error.middleware.js";

import { AppError } from "./utils/app.error.js";



const app = express();


// 1. CORS

app.use(cors());


// 2. JSON Body Parser

app.use(express.json());


// 3. URL Encoded Body Parser

app.use(express.urlencoded({extended: true,}));

// Initialize database before handling API requests
app.use(async (_req, _res, next) => {
  try {
    await initDB();
    next();
  } catch (error) {
    next(error);
  }
});
// 4. Root Route

app.get("/", (req: Request, res: Response) => {

  res.status(200).json({

    success: true,

    message: "Welcome to EventHive API",

  });

});


// 5. Authentication Routes

app.use("/api/v1/auth",authRoutes);


// 6. Event Routes

app.use("/api/v1/events", eventRoutes);


// 7. Booking Routes

app.use("/api/v1/bookings",bookingRoutes);

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to EventHive API",
  });
});

app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "EventHive API is running",
  });
});
// 8. Not Found Handler

app.use(
  (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {

    next(
      new AppError( 404,
        `Route ${req.originalUrl} not found`
      )
    );

  }
);


// 9. Global Error Handler

app.use(globalErrorHandler);


export default app;

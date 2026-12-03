import { pool } from "../../config/db.js";
import { AppError } from "../../utils/app.error.js";
import { jwtHelpers } from "../../utils/jwtHelpers.js";
import { passwordHelpers } from "../../utils/passwordHelpers.js";
import type { IRegisterPayload, IUser } from "./auth.interface.js";

const register = async (payload: IRegisterPayload) => {
  const name = payload.name.trim();
  const email = payload.email.trim().toLowerCase();
  const role = payload.role ?? "attendee";

  const existing = await pool.query<{ id: number }>(
    "SELECT id FROM users WHERE LOWER(email) = LOWER($1) LIMIT 1",
    [email]
  );

  if (existing.rows.length > 0) {
    throw new AppError(409, "Email already registered");
  }

  const hashedPassword = await passwordHelpers.hashPassword(payload.password);

  try {
    const result = await pool.query<Omit<IUser, "password">>(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, created_at, updated_at`,
      [name, email, hashedPassword, role]
    );

    return result.rows[0];
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new AppError(409, "Email already registered");
    }

    throw error;
  }
};

const login = async (email: string, password: string) => {
  const normalizedEmail = email.trim().toLowerCase();

  const result = await pool.query<
    Pick<IUser, "id" | "name" | "email" | "password" | "role">
  >(
    `SELECT id, name, email, password, role
     FROM users
     WHERE LOWER(email) = LOWER($1)
     LIMIT 1`,
    [normalizedEmail]
  );

  const user = result.rows[0];

  if (
    !user ||
    !(await passwordHelpers.comparePassword(password, user.password))
  ) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = jwtHelpers.generateToken({
    id: user.id,
    role: user.role,
  });

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const authService = {
  register,
  login,
};

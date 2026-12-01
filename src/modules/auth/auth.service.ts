import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";


import { pool } from "../../config/db.js";

import { env } from "../../config/env.js";

import { AppError } from "../../utils/app.error.js";

import type { UserRole } from "../../types/express.db.js";

interface ISignupPayload {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}

interface ILoginPayload {
  email: string;
  password: string;
}


// USER REGISTRATION

export const signupUser = async (
  payload: ISignupPayload
) => {

  const {
    name,
    email,
    password,
    role = "attendee",
  } = payload;

  // Check existing email

  const existingUser = await pool.query(
    `
    SELECT id
    FROM users
    WHERE email = $1
    `,
    [email]
  );

  if (existingUser.rows.length > 0) {

    throw new AppError(
      409,
      "Email already registered"
    );

  }

  // Hash password

  const hashedPassword = await bcrypt.hash(
    password,
    10
  );

  // Create user

  const result = await pool.query(
    `
    INSERT INTO users (
      name,
      email,
      password,
      role
    )

    VALUES ($1, $2, $3, $4)RETURNING
      id,
      name,
      email,
      role,
      created_at,
      updated_at
    `,
    [
      name,
      email,
      hashedPassword,
      role,
    ]
  );

  return result.rows[0];

};


// USER LOGIN

export const loginUser = async (
  payload: ILoginPayload
) => {

  const { email, password } = payload;

  // Find user

  const result = await pool.query(
    `
    SELECT
      id,
      name,
      email,
      password,
      role

    FROM users

    WHERE email = $1
    `,
    [email]
  );

  if (result.rows.length === 0) {

    throw new AppError(
      401,
      "Invalid email or password"
    );

  }

  const user = result.rows[0];

  // Compare password

  const isPasswordMatched = await bcrypt.compare(
    password,
    user.password
  );

  if (!isPasswordMatched) {

    throw new AppError(
      401,
      "Invalid email or password"
    );

  }

  // Generate JWT

 const signOptions: SignOptions = {
  expiresIn: env.JWT_EXPIRES_IN as NonNullable<SignOptions["expiresIn"]>,
  algorithm: "HS256",
};

const token = jwt.sign(
  {
    id: user.id,
    role: user.role,
  },
  env.JWT_SECRET,
  signOptions
);

  // Return exact response data structure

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
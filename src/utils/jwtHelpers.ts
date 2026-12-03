import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";
import { env } from "../config/env.js";

const generateToken = (payload: JwtPayload): string => {
  const options: SignOptions = {
    algorithm: "HS256",
    expiresIn: env.JWT_EXPIRES_IN as NonNullable<SignOptions["expiresIn"]>,
  };

  return jwt.sign(payload, env.JWT_SECRET, options);
};

const verifyToken = (token: string): string | JwtPayload => {
  return jwt.verify(token, env.JWT_SECRET, {
    algorithms: ["HS256"],
  });
};

export const jwtHelpers = { generateToken, verifyToken };
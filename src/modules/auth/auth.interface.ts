import type { Role } from "../../middleware/auth.middleware.js";

export interface IUser {
  id: number;
  name: string;
  email: string;
  password: string;
  role: Role;
  created_at: Date | string;
  updated_at: Date | string;
}

export interface IRegisterPayload {
  name: string;
  email: string;
  password: string;
  role?: Role;
}

import { Request } from "express";

export interface AuthUser {
  id: string;
  username: string;
  role: "ADMIN" | "SITE_MANAGER";
}

export interface AuthRequest extends Request {
  user?: AuthUser;
  sessionId?: string;
}

export interface TransferItemInput {
  toolId: string;
  quantity: number;
}

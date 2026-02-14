import { Response, NextFunction } from "express";
import { AuthRequest } from "../types";
import prisma from "../db";
import { createError } from "./errorHandler";

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const sessionId = req.cookies.session_id;
    if (!sessionId) {
      throw createError("Unauthorized", 401);
    }
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      include: { user: true },
    });
    if (!session || new Date() > session.expiresAt) {
      if (session) {
        await prisma.session.delete({ where: { id: sessionId } });
      }
      throw createError("Session expired", 401);
    }
    req.user = {
      id: session.user.id,
      username: session.user.username,
      role: session.user.role as "ADMIN" | "SITE_MANAGER",
    };
    req.sessionId = sessionId;
    next();
  } catch (error) {
    next(error);
  }
};

export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (req.user?.role !== "ADMIN") {
    return res.status(403).json({ error: "Admin access required" });
  }
  next();
};

export const requireSiteAccess = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const siteId = req.params.siteId || req.body.siteId || req.query.siteId;
    if (!siteId) {
      throw createError("Site ID required", 400);
    }
    if (req.user?.role === "ADMIN") {
      return next();
    }
    const access = await prisma.user_Site.findFirst({
      where: { userId: req.user!.id, siteId },
    });
    if (!access) {
      throw createError("Access denied", 403);
    }
    next();
  } catch (error) {
    next(error);
  }
};

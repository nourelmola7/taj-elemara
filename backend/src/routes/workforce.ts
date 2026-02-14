import { Router, Response, NextFunction } from "express";
import prisma from "../db";
import { AuthRequest } from "../types";
import { authenticate } from "../middleware/auth";
import { createError } from "../middleware/errorHandler";

const router = Router();

router.get("/today", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const siteId = req.query.siteId as string;
    if (!siteId) throw createError("siteId required", 400);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const entry = await prisma.workforceEntry.findFirst({
      where: { siteId, entryDate: { gte: today, lt: new Date(today.getTime() + 86400000) } },
    });
    res.json(entry);
  } catch (error) {
    next(error);
  }
});

router.post("/", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { siteId, workers, craftsmen, tradesJson } = req.body;
    if (!siteId) throw createError("siteId required", 400);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const existing = await prisma.workforceEntry.findFirst({
      where: { siteId, entryDate: { gte: today, lt: new Date(today.getTime() + 86400000) } },
    });
    if (existing) {
      const updated = await prisma.workforceEntry.update({
        where: { id: existing.id },
        data: { workers, craftsmen, tradesJson: JSON.stringify(tradesJson || {}) },
      });
      return res.json(updated);
    }
    const entry = await prisma.workforceEntry.create({
      data: {
        siteId,
        entryDate: today,
        workers: workers || 0,
        craftsmen: craftsmen || 0,
        tradesJson: JSON.stringify(tradesJson || {}),
        createdBy: req.user!.id,
      },
    });
    res.status(201).json(entry);
  } catch (error) {
    next(error);
  }
});

router.put("/:id", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { workers, craftsmen, tradesJson } = req.body;
    const entry = await prisma.workforceEntry.update({
      where: { id: req.params.id },
      data: { workers, craftsmen, tradesJson: JSON.stringify(tradesJson || {}) },
    });
    res.json(entry);
  } catch (error) {
    next(error);
  }
});

export default router;

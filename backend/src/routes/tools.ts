import { Router } from "express";
import prisma from "../db";
import { AuthRequest } from "../types";
import { authenticate } from "../middleware/auth";
import { createError } from "../middleware/errorHandler";

const router = Router();

router.get("/", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const tools = await prisma.tool.findMany({ orderBy: { name: "asc" } });
    res.json(tools);
  } catch (error) {
    next(error);
  }
});

router.get("/stock", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const siteId = req.query.siteId as string;
    if (!siteId) throw createError("siteId required", 400);
    const stock = await prisma.siteToolStock.findMany({
      where: { siteId, quantity: { gt: 0 } },
      include: { tool: true },
    });
    res.json(stock);
  } catch (error) {
    next(error);
  }
});

router.get("/code/:code", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const tool = await prisma.tool.findUnique({ where: { code: req.params.code } });
    if (!tool) return res.status(404).json({ error: "Tool not found" });
    res.json(tool);
  } catch (error) {
    next(error);
  }
});

export default router;

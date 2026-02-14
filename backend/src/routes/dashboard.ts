import { Router } from "express";
import prisma from "../db";
import { AuthRequest } from "../types";
import { authenticate } from "../middleware/auth";
import { createError } from "../middleware/errorHandler";

const router = Router();

const requireAdmin = (req: AuthRequest, res: any, next: any) => {
  if (req.user?.role !== "ADMIN") {
    return res.status(403).json({ error: "Admin access required" });
  }
  next();
};

router.get("/kpis", authenticate, requireAdmin, async (req: AuthRequest, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const weekAgo = new Date(today.getTime() - 7 * 86400000);
    const [activeSites, todayWorkforce, recentTransfers, pendingTransfers] = await Promise.all([
      prisma.site.count({ where: { isActive: true } }),
      prisma.workforceEntry.findMany({
        where: { entryDate: { gte: today, lt: new Date(today.getTime() + 86400000) } },
      }),
      prisma.transfer.count({ where: { createdAt: { gte: weekAgo } } }),
      prisma.transfer.count({ where: { status: "PENDING" } }),
    ]);
    const totalWorkers = todayWorkforce.reduce((sum, e) => sum + e.workers, 0);
    const totalCraftsmen = todayWorkforce.reduce((sum, e) => sum + e.craftsmen, 0);
    res.json({
      activeSites,
      todayWorkers: totalWorkers,
      todayCraftsmen: totalCraftsmen,
      sitesWithWorkforce: todayWorkforce.length,
      sitesWithoutWorkforce: activeSites - todayWorkforce.length,
      recentTransfers,
      pendingTransfers,
    });
  } catch (error) {
    next(error);
  }
});

router.get("/workforce", authenticate, requireAdmin, async (req, res, next) => {
  try {
    const entries = await prisma.workforceEntry.findMany({
      include: { site: true },
      orderBy: { entryDate: "desc" },
      take: 50,
    });
    res.json(entries);
  } catch (error) {
    next(error);
  }
});

router.get("/stock", authenticate, requireAdmin, async (req, res, next) => {
  try {
    const sites = await prisma.site.findMany({
      where: { isActive: true },
      include: { toolStocks: { where: { quantity: { gt: 0 } }, include: { tool: true } } },
    });
    res.json(sites.map((s) => ({ site: { id: s.id, name: s.name }, items: s.toolStocks })));
  } catch (error) {
    next(error);
  }
});

router.get("/transfers", authenticate, requireAdmin, async (req, res, next) => {
  try {
    const transfers = await prisma.transfer.findMany({
      include: { fromSite: true, toSite: true, creator: true, receiver: true, items: { include: { tool: true } } },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    res.json(transfers);
  } catch (error) {
    next(error);
  }
});

export default router;

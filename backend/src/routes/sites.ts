import { Router, Response, NextFunction } from "express";
import prisma from "../db";
import { AuthRequest } from "../types";
import { authenticate } from "../middleware/auth";

const router = Router();

router.get("/", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let sites;
    if (req.user!.role === "ADMIN") {
      sites = await prisma.site.findMany({
        where: { isActive: true },
        include: {
          workforceEntries: {
            where: { entryDate: { gte: today, lt: new Date(today.getTime() + 86400000) } },
            take: 1,
          },
        },
      });
    } else {
      const userSites = await prisma.user_Site.findMany({
        where: { userId: req.user!.id },
        include: {
          site: {
            include: {
              workforceEntries: {
                where: { entryDate: { gte: today, lt: new Date(today.getTime() + 86400000) } },
                take: 1,
              },
            },
          },
        },
      });
      sites = userSites.map((us) => us.site).filter((s) => s.isActive);
    }
    const result = sites.map((site) => ({
      id: site.id,
      name: site.name,
      address: site.address,
      hasWorkforceToday: site.workforceEntries.length > 0,
    }));
    res.json(result);
  } catch (error) {
    next(error);
  }
});

router.get("/:id", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const site = await prisma.site.findUnique({ where: { id: req.params.id } });
    if (!site) {
      return res.status(404).json({ error: "Site not found" });
    }
    res.json(site);
  } catch (error) {
    next(error);
  }
});

export default router;

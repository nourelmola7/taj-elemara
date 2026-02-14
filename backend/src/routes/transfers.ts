import { Router } from "express";
import prisma from "../db";
import { AuthRequest } from "../types";
import { authenticate } from "../middleware/auth";
import { createError } from "../middleware/errorHandler";

const router = Router();

router.get("/incoming", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const siteId = req.query.siteId as string;
    if (!siteId) throw createError("siteId required", 400);
    const transfers = await prisma.transfer.findMany({
      where: { toSiteId: siteId, status: "PENDING" },
      include: { fromSite: true, creator: true, items: { include: { tool: true } } },
      orderBy: { createdAt: "desc" },
    });
    res.json(transfers);
  } catch (error) {
    next(error);
  }
});

router.get("/outgoing", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const siteId = req.query.siteId as string;
    if (!siteId) throw createError("siteId required", 400);
    const transfers = await prisma.transfer.findMany({
      where: { fromSiteId: siteId },
      include: { toSite: true, receiver: true, items: { include: { tool: true } } },
      orderBy: { createdAt: "desc" },
      take: 20,
    });
    res.json(transfers);
  } catch (error) {
    next(error);
  }
});

router.post("/", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { fromSiteId, toSiteId, items } = req.body;
    if (!fromSiteId || !toSiteId || !items || items.length === 0) {
      throw createError("Missing required fields", 400);
    }
    for (const item of items) {
      const stock = await prisma.siteToolStock.findUnique({
        where: { siteId_toolId: { siteId: fromSiteId, toolId: item.toolId } },
      });
      if (!stock || stock.quantity < item.quantity) {
        throw createError("Insufficient stock", 400);
      }
    }
    const transfer = await prisma.transfer.create({
      data: {
        fromSiteId,
        toSiteId,
        createdBy: req.user!.id,
        items: { create: items.map((i: any) => ({ toolId: i.toolId, quantity: i.quantity })) },
      },
      include: { items: true },
    });
    for (const item of items) {
      await prisma.siteToolStock.update({
        where: { siteId_toolId: { siteId: fromSiteId, toolId: item.toolId } },
        data: { quantity: { decrement: item.quantity } },
      });
    }
    res.status(201).json(transfer);
  } catch (error) {
    next(error);
  }
});

router.post("/:id/receive", authenticate, async (req: AuthRequest, res, next) => {
  try {
    const transfer = await prisma.transfer.findUnique({
      where: { id: req.params.id },
      include: { items: true },
    });
    if (!transfer) throw createError("Transfer not found", 404);
    if (transfer.status === "RECEIVED") return res.json(transfer);
    if (transfer.status !== "PENDING") throw createError("Cannot receive", 400);
    for (const item of transfer.items) {
      await prisma.siteToolStock.upsert({
        where: { siteId_toolId: { siteId: transfer.toSiteId, toolId: item.toolId } },
        update: { quantity: { increment: item.quantity } },
        create: { siteId: transfer.toSiteId, toolId: item.toolId, quantity: item.quantity },
      });
    }
    const updated = await prisma.transfer.update({
      where: { id: transfer.id },
      data: { status: "RECEIVED", receivedBy: req.user!.id, receivedAt: new Date() },
    });
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

export default router;

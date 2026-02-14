import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Create admin user (PIN: 1234)
  const adminPinHash = await bcrypt.hash("1234", 10);
  const admin = await prisma.user.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      pinHash: adminPinHash,
      role: "ADMIN",
    },
  });
  console.log("Created admin user:", admin.username);

  // Create manager user (PIN: 0000)
  const managerPinHash = await bcrypt.hash("0000", 10);
  const manager = await prisma.user.upsert({
    where: { username: "manager1" },
    update: {},
    create: {
      username: "manager1",
      pinHash: managerPinHash,
      role: "SITE_MANAGER",
    },
  });
  console.log("Created manager user:", manager.username);

  // Create sites
  const site1 = await prisma.site.create({
    data: { name: "موقع الرياض", address: "حي النخيل، الرياض" },
  });
  const site2 = await prisma.site.create({
    data: { name: "موقع جدة", address: "حي الروضة، جدة" },
  });
  const site3 = await prisma.site.create({
    data: { name: "موقع الدمام", address: "حي الفيصلية، الدمام" },
  });
  console.log("Created 3 sites");

  // Assign sites to users
  await prisma.user_Site.createMany({
    data: [
      { userId: admin.id, siteId: site1.id },
      { userId: admin.id, siteId: site2.id },
      { userId: admin.id, siteId: site3.id },
      { userId: manager.id, siteId: site1.id },
      { userId: manager.id, siteId: site2.id },
    ],
  });
  console.log("Assigned sites to users");

  // Create tools
  const tools = await Promise.all([
    prisma.tool.create({ data: { code: "DRL-001", name: "دريل كهربائي", category: "أدوات كهربائية" } }),
    prisma.tool.create({ data: { code: "DRL-002", name: "دريل لاسلكي", category: "أدوات كهربائية" } }),
    prisma.tool.create({ data: { code: "SAW-001", name: "منشار كهربائي", category: "أدوات كهربائية" } }),
    prisma.tool.create({ data: { code: "HMR-001", name: "مطرقة كبيرة", category: "أدوات يدوية" } }),
    prisma.tool.create({ data: { code: "HMR-002", name: "مطرقة صغيرة", category: "أدوات يدوية" } }),
    prisma.tool.create({ data: { code: "WRN-001", name: "مفتاح ربط", category: "أدوات يدوية" } }),
    prisma.tool.create({ data: { code: "LDR-001", name: "سلم ألمنيوم 3م", category: "معدات" } }),
    prisma.tool.create({ data: { code: "LDR-002", name: "سلم ألمنيوم 5م", category: "معدات" } }),
    prisma.tool.create({ data: { code: "GEN-001", name: "مولد كهربائي", category: "معدات ثقيلة" } }),
    prisma.tool.create({ data: { code: "MIX-001", name: "خلاطة خرسانة", category: "معدات ثقيلة" } }),
  ]);
  console.log("Created", tools.length, "tools");

  // Add stock to sites
  await prisma.siteToolStock.createMany({
    data: [
      { siteId: site1.id, toolId: tools[0].id, quantity: 5 },
      { siteId: site1.id, toolId: tools[1].id, quantity: 3 },
      { siteId: site1.id, toolId: tools[3].id, quantity: 10 },
      { siteId: site1.id, toolId: tools[6].id, quantity: 2 },
      { siteId: site1.id, toolId: tools[8].id, quantity: 1 },
      { siteId: site2.id, toolId: tools[0].id, quantity: 3 },
      { siteId: site2.id, toolId: tools[2].id, quantity: 2 },
      { siteId: site2.id, toolId: tools[4].id, quantity: 8 },
      { siteId: site2.id, toolId: tools[7].id, quantity: 3 },
      { siteId: site2.id, toolId: tools[9].id, quantity: 1 },
      { siteId: site3.id, toolId: tools[1].id, quantity: 4 },
      { siteId: site3.id, toolId: tools[5].id, quantity: 6 },
    ],
  });
  console.log("Added tool stock to sites");

  console.log("Seeding completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

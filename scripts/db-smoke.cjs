// scripts/db-smoke.cjs — direct Prisma DB smoke test
require("dotenv/config");
const { PrismaClient } = require("@prisma/client");
const { PrismaNeon } = require("@prisma/adapter-neon");
const ws = require("ws");
const { neonConfig } = require("@neondatabase/serverless");

if (typeof WebSocket === "undefined") {
  neonConfig.webSocketConstructor = ws;
}

if (!process.env.DATABASE_URL) {
  console.error("ERROR: DATABASE_URL not loaded");
  process.exit(1);
}

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const [users, alumni, notices, events, courses, achievements, materials] = await Promise.all([
    prisma.user.count(),
    prisma.alumni.count(),
    prisma.notice.count(),
    prisma.event.count(),
    prisma.course.count(),
    prisma.achievement.count(),
    prisma.material.count(),
  ]);
  const [admins, teachers, students] = await Promise.all([
    prisma.user.count({ where: { role: "ADMIN" } }),
    prisma.user.count({ where: { role: "TEACHER" } }),
    prisma.user.count({ where: { role: "STUDENT" } }),
  ]);
  console.log(JSON.stringify({
    users, alumni, notices, events, courses, achievements, materials,
    admins, teachers, students,
    databaseUrlPrefix: process.env.DATABASE_URL.slice(0, 25) + "...",
  }, null, 2));
  await prisma.$disconnect();
}

main().catch((e) => { console.error("ERROR:", e.message); process.exit(1); });
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const emails = [
  "buyer@veyomint.local",
  "student@veyomint.local",
  "both@veyomint.local",
  "academy-admin@veyomint.local",
];

const users = await prisma.user.findMany({
  where: { email: { in: emails } },
  select: { email: true, role: true, customerRole: true, emailVerifiedAt: true, isActive: true },
  orderBy: { email: "asc" },
});

console.log(`DATABASE_URL host: ${(process.env.DATABASE_URL ?? "").replace(/:[^:@/]+@/, ":***@").slice(0, 80)}...`);
console.log(`Found ${users.length}/4 QA users:\n`);
console.table(users);
await prisma.$disconnect();
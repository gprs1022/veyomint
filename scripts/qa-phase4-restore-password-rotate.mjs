import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/crypto.ts";

const email = "qa-password-rotate@veyomint.local";
const password = process.env.SEED_DEV_PASSWORD ?? "LocalDevOnly!2026";
const prisma = new PrismaClient();
const hash = await hashPassword(password);
await prisma.user.update({ where: { email }, data: { passwordHash: hash } });
await prisma.$disconnect();
console.log("[qa-phase4] Restored password hash for", email);
/**
 * Staging/local CMS fix: Pradeep Singh founder LinkedIn → company/veyomint (PO approved).
 * Refuses remote/production DATABASE_URL hosts.
 */
import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const TARGET = "https://www.linkedin.com/company/veyomint";
const prisma = new PrismaClient();

function assertNonProductionDatabase() {
  const url = process.env.DATABASE_URL ?? "";
  if (!url) throw new Error("DATABASE_URL missing");
  if (/neon\.tech|supabase|vercel|amazonaws\.com|rds\.|production/i.test(url)) {
    throw new Error("Refused: remote/production-looking DATABASE_URL. Use staging Neon only with PO-approved staging URL.");
  }
}

async function main() {
  assertNonProductionDatabase();
  const member = await prisma.teamMember.findFirst({
    where: { OR: [{ slug: "pradeep-singh" }, { name: { contains: "Pradeep Singh", mode: "insensitive" } }] },
    select: { id: true, slug: true, name: true, socialLinks: true },
  });
  if (!member) throw new Error("Founder team row not found");
  const links = Array.isArray(member.socialLinks) ? [...member.socialLinks] : [];
  let updated = false;
  for (const link of links) {
    if (link && typeof link === "object" && link.label === "LinkedIn") {
      if (link.url !== TARGET) {
        link.url = TARGET;
        updated = true;
      }
    }
  }
  if (!updated) {
    console.log(`[qa-staging-founder-linkedin] Already correct for ${member.slug}`);
    return;
  }
  await prisma.teamMember.update({
    where: { id: member.id },
    data: { socialLinks: links },
  });
  console.log(`[qa-staging-founder-linkedin] Updated LinkedIn for ${member.slug}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
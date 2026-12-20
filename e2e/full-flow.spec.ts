import { expect, test } from "@playwright/test";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

test.describe.serial("Live PostgreSQL End-to-End Journeys", () => {
  const uniqueSuffix = Date.now();
  const studentEmail = `e2e-student-${uniqueSuffix}@example.com`;
  const leadEmail = `e2e-lead-${uniqueSuffix}@example.com`;
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@veyomint.com";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "ChangeMeImmediately!2026";
  const courseSlug = "2d-character-animation-fundamentals";
  const testClassTitle = `E2E Live Session ${uniqueSuffix}`;

  test.afterAll(async () => {
    try {
      await prisma.classSession.deleteMany({ where: { title: testClassTitle } });
      await prisma.contactInquiry.deleteMany({ where: { email: leadEmail } });
      await prisma.user.deleteMany({ where: { email: studentEmail } });
      await prisma.courseCommunityLink.updateMany({
        where: { course: { slug: courseSlug } },
        data: { whatsappInviteUrl: null, telegramInviteUrl: null },
      });
    } finally {
      await prisma.$disconnect();
    }
  });

  test("renders seeded PostgreSQL CMS & Play Store compliance pages", async ({ page }) => {
    await page.goto("/products");
    await expect(page.getByText("KagazGo: PDF Scanner & Tools")).toBeVisible();
    await expect(page.getByText("Balloon Kingdom: Pop & Learn")).toBeVisible();

    await page.goto("/products/balloon-kingdom/privacy");
    await expect(page.getByText("Zero Personal Data Collected")).toBeVisible();
    await expect(page.getByText("COPPA / Families Compliant")).toBeVisible();

    await page.goto("/team");
    await expect(page.getByText("Pradeep Singh")).toBeVisible();
    await expect(page.getByText("Sandeep Singh")).toBeVisible();
    await expect(page.getByText("Satyam Garg")).toBeVisible();

    await page.goto("/team/sandeep-singh");
    await expect(page.getByRole("heading", { name: "Sandeep Singh", level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Senior 2D Animator" })).toBeVisible();

    await page.goto("/services/creative");
    await expect(page.getByText("Character Design & Rigging Vault")).toBeVisible();
    await expect(page.getByText("507K+")).toBeVisible();

    await page.goto("/academy");
    await expect(
      page.getByText("2D Character Animation & Storytelling Mastery"),
    ).toBeVisible();
  });

  test("submits contact inquiry -> visible in Admin CMS -> full Academy unlock & revocation flow", async ({
    browser,
  }) => {
    const visitorCtx = await browser.newContext();
    const adminCtx = await browser.newContext();
    const studentCtx = await browser.newContext();

    const visitorPage = await visitorCtx.newPage();
    const adminPage = await adminCtx.newPage();
    const studentPage = await studentCtx.newPage();

    try {
      // 1. Visitor submits Contact Inquiry
      await visitorPage.goto("/contact");
      await visitorPage.getByLabel("Full name").fill("E2E Lead");
      await visitorPage.getByLabel("Email address").fill(leadEmail);
      await visitorPage
        .getByLabel("Project brief or details")
        .fill("Looking for a full-stack Next.js and 3D animation package.");
      await visitorPage.getByRole("button", { name: "Send Project Inquiry" }).click();
      await expect(visitorPage.getByText("Inquiry received")).toBeVisible({ timeout: 15000 });

      // 2. Super Admin logs in -> lands on /super-admin and inspects /admin/cms
      await adminPage.goto("/login");
      await adminPage.getByLabel("Email address").fill(adminEmail);
      await adminPage.getByLabel("Password").fill(adminPassword);
      await adminPage.getByRole("button", { name: "Sign In" }).click();
      await expect(adminPage).toHaveURL(/\/super-admin$/);
      await expect(adminPage.getByText("Super Admin Platform Management")).toBeVisible();

      await adminPage.goto("/admin/cms");
      await expect(adminPage.getByText(leadEmail)).toBeVisible();
      await adminPage.getByRole("button", { name: "Team", exact: true }).click();
      await expect(adminPage.getByText("Satyam Garg").first()).toBeVisible();
      await adminPage.getByRole("button", { name: "Products & Privacy" }).click();
      await expect(adminPage.getByText("KagazGo: PDF Scanner & Tools")).toBeVisible();
      await adminPage.getByRole("button", { name: "Site Settings" }).click();
      await expect(adminPage.getByText("Contact & WhatsApp Settings")).toBeVisible();

      // 3. Student registers -> verifies email via outbox link -> signs in -> blocked before enrollment
      await studentPage.goto("/register");
      await studentPage.getByRole("radio", { name: /Take a course/i }).check();
      await studentPage.getByLabel("Full name").fill("E2E Student");
      await studentPage.getByLabel("Email address").fill(studentEmail);
      await studentPage.getByLabel(/Password/).fill("StudentPass#2026");
      await studentPage.getByRole("button", { name: "Create Account" }).click();
      await expect(studentPage).toHaveURL(/\/verify-email\?/);
      await expect(studentPage.getByText(studentEmail)).toBeVisible();

      // Unverified login must be rejected before email verification
      await studentPage.goto("/login");
      await studentPage.getByLabel("Email address").fill(studentEmail);
      await studentPage.getByLabel("Password").fill("StudentPass#2026");
      await studentPage.getByRole("button", { name: "Sign In" }).click();
      await expect(
        studentPage.getByText(/verify your email address before signing in/i),
      ).toBeVisible();

      // Read dispatched verification token from PostgreSQL OutboxJob and verify email
      const jobs = await prisma.outboxJob.findMany({
        where: { jobType: "SEND_EMAIL_VERIFICATION" },
        orderBy: { createdAt: "desc" },
        take: 10,
      });
      const studentJob = jobs.find((job) => {
        const payload = job.payload as Record<string, unknown> | null;
        return payload?.email === studentEmail;
      });
      expect(studentJob).toBeTruthy();
      const verifyToken = String(
        ((studentJob?.payload as Record<string, unknown>) ?? {}).verifyToken ?? "",
      );
      expect(verifyToken.length).toBeGreaterThan(16);

      await studentPage.goto(`/verify-email?token=${encodeURIComponent(verifyToken)}`);
      await expect(studentPage.getByText(/is now verified/i)).toBeVisible();
      await studentPage.getByRole("link", { name: "Continue to Sign In" }).click();
      await expect(studentPage).toHaveURL(/\/login\?.*verified=1/);

      await studentPage.getByLabel("Password").fill("StudentPass#2026");
      await studentPage.getByRole("button", { name: "Sign In" }).click();
      await expect(studentPage).toHaveURL(/\/academy$/);
      await expect(studentPage.getByRole("heading", { name: /Learn Animation/i })).toBeVisible();

      await studentPage.goto("/academy/dashboard");
      await expect(
        studentPage.getByRole("heading", { name: "Veyomint Academy", exact: true }),
      ).toBeVisible();

      const blockedSuper = await studentPage.request.get("/api/super-admin/overview");
      expect(blockedSuper.status()).toBe(403);
      const blockedAcadAdmin = await studentPage.request.get("/api/academy-admin/overview");
      expect(blockedAcadAdmin.status()).toBe(403);

      const blockedRes = await studentPage.request.get(
        `/api/academy/courses/${courseSlug}/workspace`,
      );
      expect(blockedRes.status()).toBe(403);

      // 4. Admin configures WhatsApp, Telegram, Live Class, and grants enrollment
      await adminPage.goto("/admin/academy");
      await adminPage
        .getByPlaceholder("https://chat.whatsapp.com/...")
        .fill("https://chat.whatsapp.com/e2e-verify");
      await adminPage
        .getByPlaceholder("https://t.me/+...")
        .fill("https://t.me/+e2e-verify");
      await adminPage.getByRole("button", { name: "Save Community Links" }).click();
      await expect(adminPage.getByText("Community invite links saved.")).toBeVisible();

      await adminPage
        .getByPlaceholder("Week 2: Walk Cycle Keyframes")
        .fill(testClassTitle);
      await adminPage.locator('input[type="datetime-local"]').fill("2026-12-25T20:00");
      await adminPage
        .getByPlaceholder("https://meet.google.com/...")
        .fill("https://meet.google.com/e2e-verify-meet");
      await adminPage.getByRole("button", { name: "Add Class Session" }).click();
      await expect(adminPage.getByText("Class session scheduled.")).toBeVisible();

      await adminPage.getByPlaceholder("student@example.com").fill(studentEmail);
      await adminPage
        .getByPlaceholder("Audit reason (e.g. Offline bank transfer)")
        .fill("E2E verification grant");
      await adminPage.getByRole("button", { name: "Apply Access Change" }).click();
      await expect(adminPage.getByText("Enrollment granted and logged.")).toBeVisible();

      // 5. Student accesses gated workspace and sees Assigned Academy, Batch, WhatsApp, Telegram, and Live Class
      await studentPage.goto(`/academy/dashboard/${courseSlug}`);
      await expect(studentPage.getByText(/Batch: Founding Cohort/i)).toBeVisible();
      await expect(
        studentPage.getByRole("link", { name: /Join WhatsApp Community/i }),
      ).toHaveAttribute("href", "https://chat.whatsapp.com/e2e-verify");
      await expect(
        studentPage.getByRole("link", { name: /Join Telegram Community/i }),
      ).toHaveAttribute("href", "https://t.me/+e2e-verify");
      await expect(studentPage.getByText(testClassTitle)).toBeVisible();

      // 6. Admin revokes enrollment -> Student immediately loses workspace access
      await adminPage.locator("select").last().selectOption("REVOKE");
      await adminPage
        .getByPlaceholder("Audit reason (e.g. Offline bank transfer)")
        .fill("E2E revocation test");
      await adminPage.getByRole("button", { name: "Apply Access Change" }).click();
      await expect(adminPage.getByText("Enrollment revoked and logged.")).toBeVisible();

      const revokedRes = await studentPage.request.get(
        `/api/academy/courses/${courseSlug}/workspace`,
      );
      expect(revokedRes.status()).toBe(403);
    } finally {
      await visitorCtx.close();
      await adminCtx.close();
      await studentCtx.close();
    }
  });
});

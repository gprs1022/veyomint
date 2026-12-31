import { prisma } from "@/lib/db";
import { AdminAcademyClient } from "@/components/admin/AdminAcademyClient";

export const dynamic = "force-dynamic";

export default async function AdminAcademyPage() {
  const [courses, classes, enrollments] = process.env.DATABASE_URL
    ? await Promise.all([
        prisma.course.findMany({
          orderBy: { sortOrder: "asc" },
          take: 50,
          select: {
            id: true,
            slug: true,
            title: true,
            subtitle: true,
            descriptionMd: true,
            priceMinor: true,
            currency: true,
            durationLabel: true,
            scheduleSummary: true,
            instructorName: true,
            thumbnailUrl: true,
            maxSeats: true,
            sortOrder: true,
            isEnrollmentOpen: true,
            status: true,
            communityLink: {
              select: {
                whatsappInviteUrl: true,
                telegramInviteUrl: true,
                communityNotes: true,
              },
            },
          },
        }),
        prisma.classSession.findMany({
          orderBy: { startsAt: "desc" },
          take: 50,
          select: {
            id: true,
            courseId: true,
            title: true,
            startsAt: true,
            durationMinutes: true,
            platform: true,
            meetingUrl: true,
            passcode: true,
            recordingUrl: true,
            resourcesUrl: true,
            isPublished: true,
            status: true,
            course: { select: { title: true } },
            batch: { select: { name: true, code: true } },
          },
        }),
        prisma.enrollment.findMany({
          orderBy: { enrolledAt: "desc" },
          take: 50,
          select: {
            id: true,
            status: true,
            source: true,
            user: { select: { name: true, email: true } },
            course: { select: { id: true, title: true } },
          },
        }),
      ])
    : [[], [], []];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Academy Manager</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Manage courses, WhatsApp &amp; Telegram invite URLs, regular class schedules, and student enrollments.
        </p>
      </div>
      <AdminAcademyClient
        courses={courses}
        classes={classes.map((c) => ({ ...c, startsAt: c.startsAt.toISOString() }))}
        enrollments={enrollments}
      />
    </div>
  );
}

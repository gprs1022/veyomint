import { unstable_cache } from "next/cache";
import { EnrollmentStatus, PublishStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireEnrolledStudent } from "@/lib/auth/guards";
import { NotFoundError } from "@/lib/http";

const hasDatabase = () => Boolean(process.env.DATABASE_URL);

/**
 * Public catalog query: strictly selects non-sensitive marketing fields only.
 * Never joins or returns course_community_links or class_sessions URLs.
 */
export const getPublishedCourses = unstable_cache(
  async () => {
    if (!hasDatabase()) return [];
    return prisma.course.findMany({
      where: { status: PublishStatus.PUBLISHED },
      orderBy: { sortOrder: "asc" },
      take: 50,
      select: {
        id: true,
        slug: true,
        title: true,
        subtitle: true,
        category: true,
        level: true,
        thumbnailUrl: true,
        priceMinor: true,
        currency: true,
        durationLabel: true,
        scheduleSummary: true,
        instructorName: true,
        isEnrollmentOpen: true,
        maxSeats: true,
      },
    });
  },
  ["academy-courses"],
  { tags: ["academy:courses", "cms:home"], revalidate: 300 },
);

/**
 * Public course detail query: strictly excludes WhatsApp, Telegram, and class URLs.
 */
export const getPublishedCourseBySlug = unstable_cache(
  async (slug: string) => {
    if (!hasDatabase()) return null;
    return prisma.course.findFirst({
      where: { slug, status: PublishStatus.PUBLISHED },
      select: {
        id: true,
        slug: true,
        title: true,
        subtitle: true,
        descriptionMd: true,
        category: true,
        level: true,
        thumbnailUrl: true,
        previewVideoUrl: true,
        priceMinor: true,
        currency: true,
        durationLabel: true,
        scheduleSummary: true,
        instructorName: true,
        isEnrollmentOpen: true,
        maxSeats: true,
        modules: {
          orderBy: { sortOrder: "asc" },
          select: {
            id: true,
            title: true,
            lessons: {
              orderBy: { sortOrder: "asc" },
              select: {
                id: true,
                title: true,
                summary: true,
                durationMinutes: true,
                isFreePreview: true,
              },
            },
          },
        },
      },
    });
  },
  ["academy-course-by-slug"],
  { tags: ["academy:courses"], revalidate: 300 },
);

export async function getStudentEnrollments(userId: string) {
  return prisma.enrollment.findMany({
    where: { userId, status: EnrollmentStatus.ACTIVE },
    orderBy: { enrolledAt: "desc" },
    take: 50,
    select: {
      id: true,
      enrolledAt: true,
      course: {
        select: {
          id: true,
          slug: true,
          title: true,
          subtitle: true,
          thumbnailUrl: true,
          durationLabel: true,
          scheduleSummary: true,
          instructorName: true,
        },
      },
    },
  });
}

/**
 * Gated Student Workspace loader: verifies ACTIVE enrollment BEFORE reading
 * WhatsApp/Telegram invite URLs or live/recorded class session URLs.
 */
export async function getEnrolledCourseWorkspace(courseSlug: string) {
  const course = await prisma.course.findUnique({
    where: { slug: courseSlug },
    select: {
      id: true,
      slug: true,
      title: true,
      subtitle: true,
      durationLabel: true,
      scheduleSummary: true,
      instructorName: true,
      modules: {
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          title: true,
          lessons: {
            orderBy: { sortOrder: "asc" },
            select: {
              id: true,
              title: true,
              summary: true,
              durationMinutes: true,
            },
          },
        },
      },
    },
  });

  if (!course) {
    throw new NotFoundError("Course not found.");
  }

  // Server-side authorization gate before touching gated tables
  const session = await requireEnrolledStudent(course.id);

  const [communityLink, classSessions] = await Promise.all([
    prisma.courseCommunityLink.findUnique({
      where: { courseId: course.id },
      select: {
        whatsappInviteUrl: true,
        telegramInviteUrl: true,
        communityNotes: true,
        rotatedAt: true,
      },
    }),
    prisma.classSession.findMany({
      where: { courseId: course.id, isPublished: true },
      orderBy: { startsAt: "asc" },
      take: 100,
      select: {
        id: true,
        title: true,
        description: true,
        startsAt: true,
        durationMinutes: true,
        platform: true,
        meetingUrl: true,
        passcode: true,
        recordingUrl: true,
        resourcesUrl: true,
        status: true,
      },
    }),
  ]);

  return {
    student: session.user,
    course,
    community: communityLink ?? {
      whatsappInviteUrl: null,
      telegramInviteUrl: null,
      communityNotes: null,
      rotatedAt: null,
    },
    classSessions,
  };
}

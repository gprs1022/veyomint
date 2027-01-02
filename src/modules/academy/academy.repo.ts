import { unstable_cache } from "next/cache";
import { AcademyStatus, EnrollmentStatus, PublishStatus } from "@prisma/client";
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
      where: {
        status: PublishStatus.PUBLISHED,
        academy: { status: AcademyStatus.ACTIVE },
      },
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
        compareAtMinor: true,
        currency: true,
        durationLabel: true,
        scheduleSummary: true,
        instructorName: true,
        isEnrollmentOpen: true,
        maxSeats: true,
        seoTitle: true,
        metaDescription: true,
        canonicalUrl: true,
        ogImageUrl: true,
        noIndex: true,
        academy: {
          select: {
            id: true,
            slug: true,
            name: true,
          },
        },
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
      where: {
        slug,
        status: PublishStatus.PUBLISHED,
        academy: { status: AcademyStatus.ACTIVE },
      },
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
        compareAtMinor: true,
        currency: true,
        durationLabel: true,
        scheduleSummary: true,
        instructorName: true,
        isEnrollmentOpen: true,
        maxSeats: true,
        seoTitle: true,
        metaDescription: true,
        canonicalUrl: true,
        ogImageUrl: true,
        noIndex: true,
        academy: {
          select: {
            id: true,
            slug: true,
            name: true,
          },
        },
        batches: {
          where: { status: PublishStatus.PUBLISHED, isEnrollmentOpen: true },
          orderBy: { createdAt: "asc" },
          take: 5,
          select: {
            id: true,
            name: true,
            code: true,
            scheduleSummary: true,
            startsAt: true,
          },
        },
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
                videoUrl: true,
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
      academy: {
        select: {
          id: true,
          slug: true,
          name: true,
          tagline: true,
          logoUrl: true,
        },
      },
      batch: {
        select: {
          id: true,
          name: true,
          code: true,
          scheduleSummary: true,
          instructorName: true,
          startsAt: true,
        },
      },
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
          modules: {
            orderBy: { sortOrder: "asc" },
            select: {
              id: true,
              lessons: {
                orderBy: { sortOrder: "asc" },
                select: { id: true },
              },
            },
          },
        },
      },
    },
  });
}

export async function getStudentPortalOverview(userId: string, assignedAcademyId: string | null) {
  const [enrollments, announcements, pendingInvoices] = await Promise.all([
    getStudentEnrollments(userId),
    prisma.announcement.findMany({
      where: {
        OR: [
          { academyId: null },
          ...(assignedAcademyId ? [{ academyId: assignedAcademyId }] : []),
        ],
      },
      orderBy: [{ isPinned: "desc" }, { publishedAt: "desc" }],
      take: 6,
      select: {
        id: true,
        title: true,
        body: true,
        isPinned: true,
        publishedAt: true,
        academy: { select: { name: true } },
      },
    }),
    prisma.feeInvoice.count({
      where: { userId, status: { in: ["PENDING", "OVERDUE"] } },
    }),
  ]);

  const primaryAcademy =
    enrollments[0]?.academy ??
    (assignedAcademyId
      ? await prisma.academy.findUnique({
          where: { id: assignedAcademyId },
          select: { id: true, slug: true, name: true, tagline: true, logoUrl: true },
        })
      : null);

  return {
    enrollments,
    announcements,
    pendingInvoices,
    primaryAcademy,
  };
}

/**
 * Gated Student Workspace loader: verifies ACTIVE enrollment BEFORE reading
 * WhatsApp/Telegram invite URLs, class sessions, materials, assignments, or certificates.
 */
export async function getEnrolledCourseWorkspace(courseSlug: string) {
  const course = await prisma.course.findUnique({
    where: { slug: courseSlug },
    select: {
      id: true,
      academyId: true,
      slug: true,
      title: true,
      subtitle: true,
      durationLabel: true,
      scheduleSummary: true,
      instructorName: true,
      academy: {
        select: {
          id: true,
          slug: true,
          name: true,
          tagline: true,
          logoUrl: true,
        },
      },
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
              videoUrl: true,
              attachmentUrl: true,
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

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: session.user.id, courseId: course.id } },
    select: {
      batch: {
        select: {
          id: true,
          name: true,
          code: true,
          startsAt: true,
          scheduleSummary: true,
          instructorName: true,
          whatsappInviteUrl: true,
          telegramInviteUrl: true,
        },
      },
    },
  });

  const activeBatch = enrollment?.batch ?? null;
  const allLessonIds = course.modules.flatMap((m) => m.lessons.map((l) => l.id));

  const [
    communityLink,
    classSessions,
    completedProgress,
    studyMaterials,
    attendanceRecords,
    assignments,
    assessments,
    certificate,
    announcements,
  ] = await Promise.all([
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
      where: {
        courseId: course.id,
        isPublished: true,
        ...(activeBatch ? { OR: [{ batchId: activeBatch.id }, { batchId: null }] } : {}),
      },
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
    allLessonIds.length > 0
      ? prisma.lessonProgress.findMany({
          where: { userId: session.user.id, lessonId: { in: allLessonIds } },
          select: { lessonId: true },
        })
      : Promise.resolve([]),
    prisma.studyMaterial.findMany({
      where: {
        courseId: course.id,
        academyId: course.academyId,
        isPublished: true,
        ...(activeBatch ? { OR: [{ batchId: activeBatch.id }, { batchId: null }] } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: {
        id: true,
        title: true,
        kind: true,
        description: true,
        resourceUrl: true,
        createdAt: true,
      },
    }),
    prisma.attendanceRecord.findMany({
      where: {
        userId: session.user.id,
        academyId: course.academyId,
        session: { courseId: course.id },
      },
      select: {
        id: true,
        status: true,
        markedAt: true,
        session: { select: { title: true, startsAt: true } },
      },
    }),
    prisma.assignment.findMany({
      where: {
        courseId: course.id,
        academyId: course.academyId,
        isPublished: true,
        ...(activeBatch ? { OR: [{ batchId: activeBatch.id }, { batchId: null }] } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 30,
      select: {
        id: true,
        title: true,
        description: true,
        dueAt: true,
        maxScore: true,
        submissions: {
          where: { userId: session.user.id },
          take: 1,
          select: {
            id: true,
            submissionUrl: true,
            notes: true,
            score: true,
            feedback: true,
            status: true,
            submittedAt: true,
          },
        },
      },
    }),
    prisma.assessment.findMany({
      where: {
        courseId: course.id,
        academyId: course.academyId,
        isPublished: true,
        ...(activeBatch ? { OR: [{ batchId: activeBatch.id }, { batchId: null }] } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: {
        id: true,
        title: true,
        description: true,
        questionsJson: true,
        totalMarks: true,
        passMarks: true,
        attempts: {
          where: { userId: session.user.id },
          orderBy: { submittedAt: "desc" },
          take: 3,
          select: { id: true, score: true, passed: true, submittedAt: true },
        },
      },
    }),
    prisma.certificate.findUnique({
      where: { userId_courseId: { userId: session.user.id, courseId: course.id } },
      select: {
        id: true,
        certificateCode: true,
        recipientName: true,
        courseTitle: true,
        academyName: true,
        issuedAt: true,
      },
    }),
    prisma.announcement.findMany({
      where: {
        OR: [{ academyId: course.academyId }, { academyId: null }],
      },
      orderBy: [{ isPinned: "desc" }, { publishedAt: "desc" }],
      take: 5,
      select: {
        id: true,
        title: true,
        body: true,
        isPinned: true,
        publishedAt: true,
      },
    }),
  ]);

  return {
    student: {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
      role: session.user.role,
    },
    course,
    academy: course.academy,
    batch: activeBatch,
    community: {
      whatsappInviteUrl: activeBatch?.whatsappInviteUrl ?? communityLink?.whatsappInviteUrl ?? null,
      telegramInviteUrl: activeBatch?.telegramInviteUrl ?? communityLink?.telegramInviteUrl ?? null,
      communityNotes: communityLink?.communityNotes ?? null,
      rotatedAt: communityLink?.rotatedAt ?? null,
    },
    classSessions,
    completedLessonIds: completedProgress.map((p) => p.lessonId),
    studyMaterials,
    attendanceRecords,
    assignments,
    assessments,
    certificate,
    announcements,
  };
}

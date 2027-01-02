import type { Prisma } from "@prisma/client";
import { createAdminCrudHandlers } from "@/modules/admin/crud-factory";
import {
  upsertBlogPostSchema,
  upsertClassSessionSchema,
  upsertCourseSchema,
  upsertFaqSchema,
  upsertJobPostingSchema,
  upsertProductSchema,
  upsertProjectSchema,
  upsertServiceSchema,
  upsertTeamMemberSchema,
} from "@/modules/admin/admin.schema";

export const adminServicesCrud = createAdminCrudHandlers({
  modelName: "service",
  getDelegate: (db) => db.service as unknown as Parameters<typeof createAdminCrudHandlers>[0]["getDelegate"] extends (tx: Prisma.TransactionClient) => infer R ? R : never,
  schema: upsertServiceSchema,
  cacheTags: ["cms:services", "cms:home"],
  orderBy: { sortOrder: "asc" },
});

export const adminProductsCrud = createAdminCrudHandlers({
  modelName: "product",
  getDelegate: (db) => db.product as never,
  schema: upsertProductSchema,
  cacheTags: ["cms:products", "cms:home"],
  orderBy: { sortOrder: "asc" },
});

export const adminProjectsCrud = createAdminCrudHandlers({
  modelName: "project",
  getDelegate: (db) => db.project as never,
  schema: upsertProjectSchema,
  cacheTags: ["cms:projects", "cms:home"],
  orderBy: { sortOrder: "asc" },
});

export const adminBlogCrud = createAdminCrudHandlers({
  modelName: "blog_post",
  getDelegate: (db) => db.blogPost as never,
  schema: upsertBlogPostSchema,
  cacheTags: ["cms:blog"],
  orderBy: { createdAt: "desc" },
  transformCreate: (input, adminId) => ({
    ...input,
    authorId: adminId,
    publishedAt: input.status === "PUBLISHED" ? new Date() : null,
  }),
});

export const adminTeamCrud = createAdminCrudHandlers({
  modelName: "team_member",
  getDelegate: (db) => db.teamMember as never,
  schema: upsertTeamMemberSchema,
  cacheTags: ["cms:team"],
  orderBy: { sortOrder: "asc" },
});

export const adminCareersCrud = createAdminCrudHandlers({
  modelName: "job_posting",
  getDelegate: (db) => db.jobPosting as never,
  schema: upsertJobPostingSchema,
  cacheTags: ["cms:careers"],
  orderBy: { createdAt: "desc" },
});

export const adminFaqsCrud = createAdminCrudHandlers({
  modelName: "faq",
  getDelegate: (db) => db.faq as never,
  schema: upsertFaqSchema,
  cacheTags: ["cms:faqs"],
  orderBy: { sortOrder: "asc" },
});

export const adminCoursesCrud = createAdminCrudHandlers({
  modelName: "course",
  getDelegate: (db) => db.course as never,
  schema: upsertCourseSchema,
  cacheTags: ["academy:courses", "cms:home"],
  revalidateAcademyCourseCatalogSlug: (input) =>
    typeof input.slug === "string" ? input.slug : undefined,
  orderBy: { sortOrder: "asc" },
  transformCreateAsync: async (db, input) => {
    const defaultAcademy = await db.academy.findFirst({
      orderBy: { createdAt: "asc" },
      select: { id: true },
    });
    if (!defaultAcademy) {
      throw new Error("Default academy missing.");
    }
    return {
      ...input,
      academyId: defaultAcademy.id,
    };
  },
});

export const adminClassesCrud = createAdminCrudHandlers({
  modelName: "class_session",
  getDelegate: (db) => db.classSession as never,
  schema: upsertClassSessionSchema,
  cacheTags: ["academy:courses"],
  orderBy: { startsAt: "asc" },
  transformCreateAsync: async (db, input) => {
    const course = await db.course.findUnique({
      where: { id: String(input.courseId) },
      select: { academyId: true },
    });
    if (!course) {
      throw new Error("Course not found.");
    }
    const defaultBatch = await db.batch.findFirst({
      where: { courseId: String(input.courseId) },
      orderBy: { createdAt: "asc" },
      select: { id: true },
    });
    return {
      ...input,
      academyId: course.academyId,
      batchId: defaultBatch?.id ?? null,
    };
  },
});

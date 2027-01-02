import { NextRequest } from "next/server";
import { z, type ZodType } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/guards";
import { apiOk, handleApiError, PRIVATE_NO_STORE_HEADERS } from "@/lib/http";
import {
  invalidateAcademyCourseCatalog,
  invalidateCacheTags,
  recordAdminAudit,
} from "@/modules/admin/admin.service";
import { paginationQuerySchema } from "@/modules/admin/admin.schema";

const uuidParamSchema = z.string().uuid("Invalid resource ID");

interface CrudDelegate {
  findMany(args: Record<string, unknown>): Promise<unknown[]>;
  create(args: Record<string, unknown>): Promise<{ id: string }>;
  update(args: Record<string, unknown>): Promise<{ id: string }>;
  delete(args: Record<string, unknown>): Promise<{ id: string }>;
}

/**
 * Generates standardized, RBAC-guarded, audit-logged GET/POST/PATCH/DELETE handlers
 * for Admin CMS and Academy entities without duplicating boilerplate.
 */
export function createAdminCrudHandlers<TInput extends Record<string, unknown>>(config: {
  modelName: string;
  getDelegate: (tx: Prisma.TransactionClient | typeof prisma) => CrudDelegate;
  schema: ZodType<TInput>;
  cacheTags: string[];
  orderBy?: Record<string, "asc" | "desc">;
  transformCreate?: (input: TInput, adminId: string) => Record<string, unknown>;
  transformCreateAsync?: (
    tx: Prisma.TransactionClient,
    input: TInput,
    adminId: string,
  ) => Promise<Record<string, unknown>>;
  /** When set, revalidates academy course `unstable_cache` + public routes using `slug` from input. */
  revalidateAcademyCourseCatalogSlug?: (input: TInput) => string | undefined;
}) {
  const list = async (req: NextRequest) => {
    const requestId = req.headers.get("x-request-id") ?? undefined;
    try {
      await requireAdmin();
      const { limit } = paginationQuerySchema.parse({
        limit: req.nextUrl.searchParams.get("limit") ?? 50,
      });

      const items = await config.getDelegate(prisma).findMany({
        take: limit,
        orderBy: config.orderBy ?? { createdAt: "desc" },
      });

      return apiOk({ items }, { status: 200, headers: PRIVATE_NO_STORE_HEADERS });
    } catch (err) {
      return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
    }
  };

  const create = async (req: NextRequest) => {
    const requestId = req.headers.get("x-request-id") ?? undefined;
    try {
      const admin = await requireAdmin();
      const body = await req.json();
      const parsed = config.schema.parse(body);

      const created = await prisma.$transaction(async (tx) => {
        const data = config.transformCreateAsync
          ? await config.transformCreateAsync(tx, parsed, admin.user.id)
          : config.transformCreate
            ? config.transformCreate(parsed, admin.user.id)
            : parsed;
        const record = await config.getDelegate(tx).create({ data });
        await recordAdminAudit(tx, {
          actorId: admin.user.id,
          action: `${config.modelName.toUpperCase()}_CREATED`,
          targetType: config.modelName,
          targetId: record.id,
        });
        return record;
      });

      invalidateCacheTags(config.cacheTags);
      if (config.revalidateAcademyCourseCatalogSlug) {
        invalidateAcademyCourseCatalog(config.revalidateAcademyCourseCatalogSlug(parsed));
      }
      return apiOk({ item: created }, { status: 201, headers: PRIVATE_NO_STORE_HEADERS });
    } catch (err) {
      return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
    }
  };

  const update = async (
    req: NextRequest,
    context: { params: Promise<{ id: string }> },
  ) => {
    const requestId = req.headers.get("x-request-id") ?? undefined;
    try {
      const admin = await requireAdmin();
      const { id: rawId } = await context.params;
      const id = uuidParamSchema.parse(rawId);
      const body = await req.json();
      const parsed = config.schema.parse(body);

      const updated = await prisma.$transaction(async (tx) => {
        const record = await config.getDelegate(tx).update({
          where: { id },
          data: parsed,
        });
        await recordAdminAudit(tx, {
          actorId: admin.user.id,
          action: `${config.modelName.toUpperCase()}_UPDATED`,
          targetType: config.modelName,
          targetId: id,
        });
        return record;
      });

      invalidateCacheTags(config.cacheTags);
      if (config.revalidateAcademyCourseCatalogSlug) {
        invalidateAcademyCourseCatalog(config.revalidateAcademyCourseCatalogSlug(parsed));
      }
      return apiOk({ item: updated }, { status: 200, headers: PRIVATE_NO_STORE_HEADERS });
    } catch (err) {
      return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
    }
  };

  const remove = async (
    req: NextRequest,
    context: { params: Promise<{ id: string }> },
  ) => {
    const requestId = req.headers.get("x-request-id") ?? undefined;
    try {
      const admin = await requireAdmin();
      const { id: rawId } = await context.params;
      const id = uuidParamSchema.parse(rawId);

      let catalogSlug: string | undefined;
      if (config.revalidateAcademyCourseCatalogSlug && config.modelName === "course") {
        const existing = await prisma.course.findUnique({ where: { id }, select: { slug: true } });
        catalogSlug = existing?.slug;
      }

      await prisma.$transaction(async (tx) => {
        await config.getDelegate(tx).delete({ where: { id } });
        await recordAdminAudit(tx, {
          actorId: admin.user.id,
          action: `${config.modelName.toUpperCase()}_DELETED`,
          targetType: config.modelName,
          targetId: id,
        });
      });

      invalidateCacheTags(config.cacheTags);
      if (config.revalidateAcademyCourseCatalogSlug) {
        invalidateAcademyCourseCatalog(catalogSlug);
      }
      return apiOk({ deleted: true, id }, { status: 200, headers: PRIVATE_NO_STORE_HEADERS });
    } catch (err) {
      return handleApiError(err, requestId, PRIVATE_NO_STORE_HEADERS);
    }
  };

  return { list, create, update, remove };
}

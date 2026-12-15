import { adminBlogCrud } from "@/modules/admin/crud-registry";

export const dynamic = "force-dynamic";
export const PATCH = adminBlogCrud.update;
export const DELETE = adminBlogCrud.remove;

import { adminBlogCrud } from "@/modules/admin/crud-registry";

export const dynamic = "force-dynamic";
export const GET = adminBlogCrud.list;
export const POST = adminBlogCrud.create;

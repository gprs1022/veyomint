import { adminCoursesCrud } from "@/modules/admin/crud-registry";

export const dynamic = "force-dynamic";
export const GET = adminCoursesCrud.list;
export const POST = adminCoursesCrud.create;

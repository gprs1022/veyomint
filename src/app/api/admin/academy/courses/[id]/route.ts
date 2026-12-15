import { adminCoursesCrud } from "@/modules/admin/crud-registry";

export const dynamic = "force-dynamic";
export const PATCH = adminCoursesCrud.update;
export const DELETE = adminCoursesCrud.remove;

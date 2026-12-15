import { adminCareersCrud } from "@/modules/admin/crud-registry";

export const dynamic = "force-dynamic";
export const PATCH = adminCareersCrud.update;
export const DELETE = adminCareersCrud.remove;

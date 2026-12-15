import { adminClassesCrud } from "@/modules/admin/crud-registry";

export const dynamic = "force-dynamic";
export const PATCH = adminClassesCrud.update;
export const DELETE = adminClassesCrud.remove;

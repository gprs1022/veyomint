import { adminProjectsCrud } from "@/modules/admin/crud-registry";

export const dynamic = "force-dynamic";
export const PATCH = adminProjectsCrud.update;
export const DELETE = adminProjectsCrud.remove;

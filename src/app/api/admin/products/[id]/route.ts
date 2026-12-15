import { adminProductsCrud } from "@/modules/admin/crud-registry";

export const dynamic = "force-dynamic";
export const PATCH = adminProductsCrud.update;
export const DELETE = adminProductsCrud.remove;

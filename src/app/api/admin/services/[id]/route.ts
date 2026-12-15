import { adminServicesCrud } from "@/modules/admin/crud-registry";

export const dynamic = "force-dynamic";
export const PATCH = adminServicesCrud.update;
export const DELETE = adminServicesCrud.remove;

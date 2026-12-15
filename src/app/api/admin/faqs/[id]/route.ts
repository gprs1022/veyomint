import { adminFaqsCrud } from "@/modules/admin/crud-registry";

export const dynamic = "force-dynamic";
export const PATCH = adminFaqsCrud.update;
export const DELETE = adminFaqsCrud.remove;

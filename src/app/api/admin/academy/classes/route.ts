import { adminClassesCrud } from "@/modules/admin/crud-registry";

export const dynamic = "force-dynamic";
export const GET = adminClassesCrud.list;
export const POST = adminClassesCrud.create;

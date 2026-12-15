import { adminProductsCrud } from "@/modules/admin/crud-registry";

export const dynamic = "force-dynamic";
export const GET = adminProductsCrud.list;
export const POST = adminProductsCrud.create;

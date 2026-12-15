import { adminProjectsCrud } from "@/modules/admin/crud-registry";

export const dynamic = "force-dynamic";
export const GET = adminProjectsCrud.list;
export const POST = adminProjectsCrud.create;

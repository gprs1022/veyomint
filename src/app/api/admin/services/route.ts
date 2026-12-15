import { adminServicesCrud } from "@/modules/admin/crud-registry";

export const dynamic = "force-dynamic";
export const GET = adminServicesCrud.list;
export const POST = adminServicesCrud.create;

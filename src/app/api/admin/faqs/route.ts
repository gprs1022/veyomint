import { adminFaqsCrud } from "@/modules/admin/crud-registry";

export const dynamic = "force-dynamic";
export const GET = adminFaqsCrud.list;
export const POST = adminFaqsCrud.create;

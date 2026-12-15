import { adminCareersCrud } from "@/modules/admin/crud-registry";

export const dynamic = "force-dynamic";
export const GET = adminCareersCrud.list;
export const POST = adminCareersCrud.create;

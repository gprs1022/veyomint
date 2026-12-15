import { adminTeamCrud } from "@/modules/admin/crud-registry";

export const dynamic = "force-dynamic";
export const GET = adminTeamCrud.list;
export const POST = adminTeamCrud.create;

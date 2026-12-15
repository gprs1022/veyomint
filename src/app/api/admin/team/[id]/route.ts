import { adminTeamCrud } from "@/modules/admin/crud-registry";

export const dynamic = "force-dynamic";
export const PATCH = adminTeamCrud.update;
export const DELETE = adminTeamCrud.remove;

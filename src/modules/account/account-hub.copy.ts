/** Legacy URL; guarded — visible users are redirected to application status. */
export const ACCOUNT_MARKETPLACE_ROLES_PATH = "/account/roles" as const;

export const ACCOUNT_APPLICATION_STATUS_PATH = "/account/application-status" as const;

export const ACCOUNT_APPLICATION_STATUS_NAV_LABEL = "Application status";
export const ACCOUNT_APPLICATION_STATUS_TITLE = "Application status";
export const ACCOUNT_APPLICATION_STATUS_LEAD =
  "Status for seller, story writer, and voice artist programs. New applications start on the Creative Store — Veyomint approves every role.";

/** @deprecated Use APPLICATION_STATUS_* — kept for redirects and bookmarks. */
export const ACCOUNT_MARKETPLACE_ROLES_NAV_LABEL = ACCOUNT_APPLICATION_STATUS_NAV_LABEL;
export const ACCOUNT_MARKETPLACE_ROLES_TITLE = ACCOUNT_APPLICATION_STATUS_TITLE;

/** Super Admin cross-user staff + capability decisions live in the platform portal. */
export const SUPER_ADMIN_USER_ACCESS_PATH = "/super-admin" as const;
export const SUPER_ADMIN_USER_ACCESS_LABEL = "Manage users & access";
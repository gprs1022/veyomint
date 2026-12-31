/** Keys accepted by `POST /api/admin/media` form field `folder`. */
export const ADMIN_MEDIA_FOLDER_KEYS = [
  "team",
  "testimonials",
  "courses",
  "products",
  "portfolio",
  "blog",
  "banners",
  "shared",
] as const;

export type AdminMediaFolderKey = (typeof ADMIN_MEDIA_FOLDER_KEYS)[number];
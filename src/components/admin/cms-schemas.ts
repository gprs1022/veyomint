import { VEYOMINT_CONTACT_EMAIL } from "@/lib/contact-email";

export type CmsFieldKind =
  | "text"
  | "textarea"
  | "number"
  | "checkbox"
  | "select"
  | "list"
  | "json";

export interface CmsFieldConfig {
  key: string;
  label: string;
  kind: CmsFieldKind;
  required?: boolean;
  placeholder?: string;
  options?: Array<{ label: string; value: string }>;
  defaultValue: unknown;
  nullableWhenEmpty?: boolean;
  fullWidth?: boolean;
}

export interface CmsCollectionConfig {
  id: "services" | "products" | "projects" | "blog" | "team" | "careers" | "faqs";
  label: string;
  endpoint: string;
  titleKey: string;
  subtitleKey?: string;
  statusKey?: string;
  fields: CmsFieldConfig[];
}

const PUBLISH_STATUS_OPTIONS = [
  { label: "DRAFT", value: "DRAFT" },
  { label: "PUBLISHED", value: "PUBLISHED" },
  { label: "ARCHIVED", value: "ARCHIVED" },
];

export const CMS_COLLECTIONS: Record<CmsCollectionConfig["id"], CmsCollectionConfig> = {
  services: {
    id: "services",
    label: "Studios & Services",
    endpoint: "/api/admin/services",
    titleKey: "title",
    subtitleKey: "studio",
    statusKey: "status",
    fields: [
      { key: "slug", label: "Slug", kind: "text", required: true, placeholder: "nextjs-platforms", defaultValue: "" },
      { key: "title", label: "Service Title", kind: "text", required: true, placeholder: "Full-Stack Next.js Platforms", defaultValue: "" },
      {
        key: "studio",
        label: "Studio",
        kind: "select",
        options: [
          { label: "TECHNOLOGY", value: "TECHNOLOGY" },
          { label: "CREATIVE", value: "CREATIVE" },
        ],
        defaultValue: "TECHNOLOGY",
      },
      { key: "status", label: "Status", kind: "select", options: PUBLISH_STATUS_OPTIONS, defaultValue: "DRAFT" },
      { key: "shortDesc", label: "Short Summary", kind: "text", required: true, defaultValue: "", fullWidth: true },
      { key: "fullDesc", label: "Full Description", kind: "textarea", required: true, defaultValue: "", fullWidth: true },
      { key: "targetAudience", label: "Target Audience", kind: "text", required: true, defaultValue: "" },
      { key: "typicalProblem", label: "Typical Problem Solved", kind: "text", required: true, defaultValue: "" },
      { key: "deliverables", label: "Deliverables (one per line or comma-separated)", kind: "list", defaultValue: [], fullWidth: true },
      { key: "toolsAndTech", label: "Tools & Tech (comma-separated)", kind: "list", defaultValue: [], fullWidth: true },
      { key: "iconName", label: "Lucide Icon Name", kind: "text", required: true, defaultValue: "Code2" },
      { key: "badge", label: "Badge (Optional)", kind: "text", nullableWhenEmpty: true, defaultValue: "" },
      { key: "sortOrder", label: "Sort Order", kind: "number", defaultValue: 0 },
    ],
  },
  products: {
    id: "products",
    label: "Products & Play Store Legal",
    endpoint: "/api/admin/products",
    titleKey: "name",
    subtitleKey: "packageName",
    statusKey: "status",
    fields: [
      { key: "slug", label: "Slug", kind: "text", required: true, placeholder: "kagazgo", defaultValue: "" },
      { key: "name", label: "Product Name", kind: "text", required: true, defaultValue: "" },
      { key: "packageName", label: "Package ID", kind: "text", nullableWhenEmpty: true, placeholder: "com.veyomint.app", defaultValue: "" },
      { key: "tagline", label: "Tagline", kind: "text", required: true, defaultValue: "" },
      {
        key: "category",
        label: "Category",
        kind: "select",
        options: [
          { label: "game", value: "game" },
          { label: "utility", value: "utility" },
          { label: "tool", value: "tool" },
          { label: "creative", value: "creative" },
        ],
        defaultValue: "utility",
      },
      {
        key: "productStatus",
        label: "Release Stage",
        kind: "select",
        options: [
          { label: "live", value: "live" },
          { label: "beta", value: "beta" },
          { label: "coming-soon", value: "coming-soon" },
        ],
        defaultValue: "live",
      },
      { key: "status", label: "Publish Status", kind: "select", options: PUBLISH_STATUS_OPTIONS, defaultValue: "DRAFT" },
      { key: "supportEmail", label: "Support Email", kind: "text", required: true, defaultValue: VEYOMINT_CONTACT_EMAIL },
      { key: "shortDescription", label: "Short Description", kind: "text", required: true, defaultValue: "", fullWidth: true },
      { key: "description", label: "Full Description", kind: "textarea", required: true, defaultValue: "", fullWidth: true },
      { key: "iconUrl", label: "Icon Path / URL", kind: "text", required: true, defaultValue: "/logo.png" },
      { key: "version", label: "Version", kind: "text", nullableWhenEmpty: true, defaultValue: "1.0.0" },
      { key: "playStoreUrl", label: "Google Play URL", kind: "text", nullableWhenEmpty: true, defaultValue: "" },
      { key: "appStoreUrl", label: "App Store URL", kind: "text", nullableWhenEmpty: true, defaultValue: "" },
      { key: "webAppUrl", label: "Web App URL", kind: "text", nullableWhenEmpty: true, defaultValue: "" },
      { key: "featureGraphic", label: "Feature Graphic Path", kind: "text", nullableWhenEmpty: true, defaultValue: "" },
      { key: "platforms", label: "Platforms (comma-separated)", kind: "list", defaultValue: ["android"] },
      { key: "screenshots", label: "Screenshot Paths (one per line)", kind: "list", defaultValue: [], fullWidth: true },
      { key: "features", label: "Key Features (one per line)", kind: "list", defaultValue: [], fullWidth: true },
      {
        key: "privacyPolicy",
        label: "Play Store Privacy Policy JSON",
        kind: "json",
        defaultValue: {
          effectiveDate: new Date().toISOString().slice(0, 10),
          lastReviewed: new Date().toISOString().slice(0, 10),
          dataCollected: [],
          thirdParties: [],
          retentionPolicy: "",
          deletionInstructions: "",
          contactEmail: VEYOMINT_CONTACT_EMAIL,
          coppaCompliant: false,
          gdprCompliant: false,
        },
        fullWidth: true,
      },
      { key: "faqs", label: "Product FAQs JSON ([{\"question\",\"answer\"}])", kind: "json", defaultValue: [], fullWidth: true },
      { key: "sortOrder", label: "Sort Order", kind: "number", defaultValue: 0 },
    ],
  },
  projects: {
    id: "projects",
    label: "Portfolio Projects",
    endpoint: "/api/admin/projects",
    titleKey: "title",
    subtitleKey: "category",
    statusKey: "status",
    fields: [
      { key: "slug", label: "Slug", kind: "text", required: true, defaultValue: "" },
      { key: "title", label: "Project Title", kind: "text", required: true, defaultValue: "" },
      {
        key: "category",
        label: "Category",
        kind: "select",
        options: [
          { label: "apps", value: "apps" },
          { label: "websites", value: "websites" },
          { label: "animation", value: "animation" },
        ],
        defaultValue: "websites",
      },
      {
        key: "studio",
        label: "Studio",
        kind: "select",
        options: [
          { label: "TECHNOLOGY", value: "TECHNOLOGY" },
          { label: "CREATIVE", value: "CREATIVE" },
        ],
        defaultValue: "TECHNOLOGY",
      },
      { key: "attribution", label: "Attribution", kind: "text", required: true, defaultValue: "Veyomint Studio" },
      { key: "year", label: "Year", kind: "text", required: true, defaultValue: "2026" },
      { key: "headline", label: "Headline", kind: "text", required: true, defaultValue: "", fullWidth: true },
      { key: "summary", label: "Summary", kind: "textarea", required: true, defaultValue: "", fullWidth: true },
      { key: "coverImageUrl", label: "Cover Image Path / URL", kind: "text", required: true, defaultValue: "/banner.png" },
      { key: "publicUrl", label: "Live URL", kind: "text", nullableWhenEmpty: true, defaultValue: "" },
      { key: "demoVideoUrl", label: "Demo Video URL", kind: "text", nullableWhenEmpty: true, defaultValue: "" },
      { key: "platforms", label: "Platforms (comma-separated)", kind: "list", defaultValue: ["Web"] },
      { key: "technologies", label: "Technologies (comma-separated)", kind: "list", defaultValue: ["Next.js", "PostgreSQL"] },
      { key: "featured", label: "Featured on Homepage", kind: "checkbox", defaultValue: false },
      { key: "caseStudy", label: "Case Study JSON", kind: "json", defaultValue: {}, fullWidth: true },
      { key: "sortOrder", label: "Sort Order", kind: "number", defaultValue: 0 },
      { key: "status", label: "Publish Status", kind: "select", options: PUBLISH_STATUS_OPTIONS, defaultValue: "DRAFT" },
    ],
  },
  blog: {
    id: "blog",
    label: "Blog & Engineering Notes",
    endpoint: "/api/admin/blog",
    titleKey: "title",
    subtitleKey: "category",
    statusKey: "status",
    fields: [
      { key: "slug", label: "Slug", kind: "text", required: true, placeholder: "slug-like-nextjs-postgres", defaultValue: "" },
      { key: "title", label: "Article Title", kind: "text", required: true, defaultValue: "" },
      {
        key: "category",
        label: "Category",
        kind: "select",
        options: [
          { label: "article", value: "article" },
          { label: "tutorial", value: "tutorial" },
          { label: "breakdown", value: "breakdown" },
        ],
        defaultValue: "article",
      },
      { key: "readingTimeMinutes", label: "Read Time (min)", kind: "number", defaultValue: 4 },
      { key: "tags", label: "Tags (comma-separated)", kind: "list", defaultValue: [] },
      { key: "coverImageUrl", label: "Cover Image Path", kind: "text", nullableWhenEmpty: true, defaultValue: "" },
      { key: "excerpt", label: "Excerpt (min 10 chars)", kind: "text", required: true, defaultValue: "", fullWidth: true },
      { key: "contentMarkdown", label: "Markdown Content (min 20 chars)", kind: "textarea", required: true, defaultValue: "", fullWidth: true },
      { key: "status", label: "Status", kind: "select", options: PUBLISH_STATUS_OPTIONS, defaultValue: "PUBLISHED" },
    ],
  },
  team: {
    id: "team",
    label: "Team Members",
    endpoint: "/api/admin/team",
    titleKey: "name",
    subtitleKey: "role",
    statusKey: "status",
    fields: [
      { key: "slug", label: "Slug", kind: "text", required: true, defaultValue: "" },
      { key: "name", label: "Full Name", kind: "text", required: true, defaultValue: "" },
      { key: "role", label: "Role / Title", kind: "text", required: true, defaultValue: "" },
      { key: "department", label: "Department", kind: "text", required: true, defaultValue: "Engineering & Creative" },
      { key: "bio", label: "Bio", kind: "textarea", required: true, defaultValue: "", fullWidth: true },
      { key: "avatarUrl", label: "Avatar Image Path", kind: "text", nullableWhenEmpty: true, defaultValue: "/images/profile.png" },
      { key: "capabilities", label: "Capabilities (comma-separated)", kind: "list", defaultValue: [], fullWidth: true },
      { key: "socialLinks", label: "Social Links JSON ([{\"label\",\"url\"}])", kind: "json", defaultValue: [], fullWidth: true },
      { key: "sortOrder", label: "Sort Order", kind: "number", defaultValue: 0 },
      { key: "status", label: "Status", kind: "select", options: PUBLISH_STATUS_OPTIONS, defaultValue: "PUBLISHED" },
    ],
  },
  careers: {
    id: "careers",
    label: "Careers & Openings",
    endpoint: "/api/admin/careers",
    titleKey: "title",
    subtitleKey: "department",
    statusKey: "status",
    fields: [
      { key: "slug", label: "Slug", kind: "text", required: true, defaultValue: "" },
      { key: "title", label: "Job Title", kind: "text", required: true, defaultValue: "" },
      { key: "department", label: "Department", kind: "text", required: true, defaultValue: "Creative Studio" },
      { key: "locationType", label: "Location", kind: "text", required: true, defaultValue: "Remote (India)" },
      { key: "employmentType", label: "Employment Type", kind: "text", required: true, defaultValue: "Full-Time / Contract" },
      { key: "descriptionMd", label: "Role Description (Markdown, min 20 chars)", kind: "textarea", required: true, defaultValue: "", fullWidth: true },
      { key: "status", label: "Status", kind: "select", options: PUBLISH_STATUS_OPTIONS, defaultValue: "DRAFT" },
    ],
  },
  faqs: {
    id: "faqs",
    label: "FAQs",
    endpoint: "/api/admin/faqs",
    titleKey: "question",
    subtitleKey: "scope",
    statusKey: "status",
    fields: [
      {
        key: "scope",
        label: "Scope",
        kind: "select",
        options: [
          { label: "general", value: "general" },
          { label: "studio", value: "studio" },
          { label: "academy", value: "academy" },
        ],
        defaultValue: "general",
      },
      { key: "sortOrder", label: "Sort Order", kind: "number", defaultValue: 0 },
      { key: "status", label: "Status", kind: "select", options: PUBLISH_STATUS_OPTIONS, defaultValue: "PUBLISHED" },
      { key: "question", label: "Question", kind: "text", required: true, defaultValue: "", fullWidth: true },
      { key: "answer", label: "Answer", kind: "textarea", required: true, defaultValue: "", fullWidth: true },
    ],
  },
};

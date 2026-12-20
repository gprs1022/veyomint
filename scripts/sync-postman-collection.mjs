/**
 * Validates API route coverage in postman/veyomint.postman_collection.json
 * and applies known structural fixes (metadata, missing endpoints, stale requests).
 *
 * Usage: node scripts/sync-postman-collection.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const COLLECTION_PATH = path.join(ROOT, "postman", "veyomint.postman_collection.json");
const API_ROOT = path.join(ROOT, "src", "app", "api");

const HTTP_METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"];

function routeFileToApiPath(routeFile) {
  const rel = path.relative(API_ROOT, path.dirname(routeFile)).replace(/\\/g, "/");
  const segments = rel.split("/").map((seg) => {
    if (seg.startsWith("[") && seg.endsWith("]")) {
      const name = seg.slice(1, -1);
      if (name === "slug") return "{{courseSlug}}";
      if (name === "id") return "{{entityId}}";
      if (name === "licenseId") return "{{licenseId}}";
      return `{{${name}}}`;
    }
    return seg;
  });
  return `/api/${segments.join("/")}`;
}

function methodsFromRouteSource(source) {
  const found = new Set();
  for (const m of HTTP_METHODS) {
    const reFn = new RegExp(`export\\s+async\\s+function\\s+${m}\\b`);
    const reConst = new RegExp(`export\\s+const\\s+${m}\\s*=`);
    if (reFn.test(source) || reConst.test(source)) found.add(m);
  }
  return found;
}

function walkRouteFiles(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkRouteFiles(full, out);
    else if (ent.name === "route.ts") out.push(full);
  }
  return out;
}

function collectCodebaseEndpoints() {
  const endpoints = [];
  for (const file of walkRouteFiles(API_ROOT)) {
    const source = fs.readFileSync(file, "utf8");
    const apiPath = routeFileToApiPath(file);
    for (const method of methodsFromRouteSource(source)) {
      endpoints.push({ method, path: apiPath });
    }
  }
  endpoints.sort((a, b) => a.path.localeCompare(b.path) || a.method.localeCompare(b.method));
  return endpoints;
}

function normalizePostmanPath(rawPath) {
  return rawPath
    .replace(/\{\{baseUrl\}\}/g, "")
    .replace(/\/+/g, "/")
    .replace(/\?.*$/, "");
}

function collectCollectionRequests(items, out = []) {
  for (const item of items) {
    if (item.item) collectCollectionRequests(item.item, out);
    if (item.request) {
      const method = item.request.method;
      const url = item.request.url;
      const raw =
        typeof url === "string"
          ? url
          : url.raw ?? [url.host?.[0], ...(url.path ?? [])].filter(Boolean).join("/");
      out.push({ name: item.name, method, path: normalizePostmanPath(raw) });
    }
  }
  return out;
}

function normalizeDynamicPath(p) {
  return p.replace(/\{\{[^}]+\}\}/g, "{{param}}");
}

function key(e) {
  return `${e.method} ${normalizeDynamicPath(e.path)}`;
}

function makeRequest({ name, method, apiPath, body, description, query }) {
  const pathSegments = apiPath.replace(/^\//, "").split("/");
  const url = {
    raw: `{{baseUrl}}${apiPath}${query ? `?${query}` : ""}`,
    host: ["{{baseUrl}}"],
    path: pathSegments,
  };
  if (query) {
    const [qKey, qVal] = query.split("=");
    url.query = [{ key: qKey, value: qVal }];
  }
  const req = { name, request: { method, header: [], url } };
  if (description) req.request.description = description;
  if (body) {
    req.request.header = [{ key: "Content-Type", value: "application/json" }];
    req.request.body = {
      mode: "raw",
      raw: body,
      options: { raw: { language: "json" } },
    };
  }
  return req;
}

function findFolder(collection, folderName) {
  return collection.item.find((f) => f.name === folderName);
}

function ensureRequestsInFolder(folder, folderName, requests) {
  if (!folder) throw new Error(`Folder not found: ${folderName}`);
  const existing = new Set(collectCollectionRequests(folder.item).map((r) => key({ method: r.method, path: r.path })));
  for (const r of requests) {
    if (!existing.has(key({ method: r.method, path: r.apiPath }))) {
      folder.item.push(makeRequest(r));
    }
  }
}

function removeRequestByName(folder, names) {
  const set = new Set(names);
  folder.item = folder.item.filter((i) => !set.has(i.name));
}

function updateCollection() {
  const collection = JSON.parse(fs.readFileSync(COLLECTION_PATH, "utf8"));

  const health = findFolder(collection, "01. Health & Infra");
  ensureRequestsInFolder(health, "01. Health & Infra", [
    {
      name: "Process Outbox Queue (GET)",
      method: "GET",
      apiPath: "/api/internal/outbox/process",
      description: "Same as POST — Vercel Cron may use GET or POST with Bearer CRON_SECRET.",
    },
  ]);
  const outboxPost = health?.item.find((i) => i.name === "Process Outbox Queue (Cron)");
  if (outboxPost?.request) {
    outboxPost.name = "Process Outbox Queue (POST)";
    if (!outboxPost.request.header?.some((h) => h.key === "Authorization")) {
      outboxPost.request.header = [
        { key: "Authorization", value: "Bearer {{cronSecret}}" },
        ...(outboxPost.request.header ?? []),
      ];
    }
  }

  const academyAdmin = findFolder(collection, "05. Academy Admin (Multi-Tenant)");
  if (academyAdmin) {
    academyAdmin.item = academyAdmin.item.filter((i) => i.name !== "Academy Admin Students (GET)");
    const postStudent = academyAdmin.item.find((i) => i.name === "Academy Admin Students (POST)");
    if (postStudent?.request?.body) {
      postStudent.request.body.raw =
        '{\n  "name": "New Student",\n  "email": "student@example.com",\n  "password": "TempPassword!123"\n}';
    }
    academyAdmin.item = academyAdmin.item.filter((i) => i.name !== "Academy Admin Academics (GET)");
    const academicsPost = academyAdmin.item.find((i) => i.name === "Academy Admin Academics (POST)");
    if (academicsPost?.request?.body) {
      academicsPost.request.body.raw =
        '{\n  "action": "CREATE_BATCH",\n  "data": {\n    "courseId": "{{entityId}}",\n    "name": "Batch 2",\n    "code": "B2"\n  }\n}';
    }
    ensureRequestsInFolder(academyAdmin, "05. Academy Admin (Multi-Tenant)", [
      {
        name: "Academy Admin Students (PATCH)",
        method: "PATCH",
        apiPath: "/api/academy-admin/students",
        body:
          '{\n  "studentId": "{{userId}}",\n  "name": "Renamed Student",\n  "isActive": true\n}',
      },
    ]);
  }

  const auth = findFolder(collection, "02. Authentication");
  ensureRequestsInFolder(auth, "02. Authentication", [
    {
      name: "Google Sign-In",
      method: "POST",
      apiPath: "/api/auth/google",
      body: '{\n  "credential": "{{googleIdToken}}",\n  "customerRole": "BUYER"\n}',
      description:
        "Requires GOOGLE_CLIENT_ID on server. credential is a Google ID token from the client GIS button.",
    },
  ]);

  let account = findFolder(collection, "11. Account, Profile & Capabilities");
  if (!account) {
    account = { name: "11. Account, Profile & Capabilities", item: [] };
    const webhookIdx = collection.item.findIndex((f) => f.name === "10. Webhooks");
    collection.item.splice(webhookIdx, 0, account);
  }
  ensureRequestsInFolder(account, "11. Account, Profile & Capabilities", [
    { name: "Get Account Profile", method: "GET", apiPath: "/api/account/profile" },
    {
      name: "Update Account Profile",
      method: "PATCH",
      apiPath: "/api/account/profile",
      body: '{\n  "name": "Updated Name",\n  "bio": "Short bio",\n  "country": "IN"\n}',
    },
    { name: "List Capabilities & Applications", method: "GET", apiPath: "/api/account/capabilities" },
    {
      name: "Apply for Capability",
      method: "POST",
      apiPath: "/api/account/capabilities/apply",
      body: '{\n  "capability": "SELLER",\n  "payload": {}\n}',
    },
    {
      name: "Update Customer Interests",
      method: "PATCH",
      apiPath: "/api/account/interests",
      body: '{\n  "customerRole": "BOTH"\n}',
    },
  ]);

  const admin = findFolder(collection, "08. Admin CMS & Legacy Academy");
  const listMedia = admin?.item.find((i) => i.name === "List Media");
  if (listMedia) {
    listMedia.name = "Upload Media Asset";
    listMedia.request.method = "POST";
    listMedia.request.header = [];
    listMedia.request.body = {
      mode: "formdata",
      formdata: [
        {
          key: "file",
          type: "file",
          src: [],
          description: "PNG, JPEG, or WebP · max 512 KB",
        },
      ],
    };
    listMedia.request.description = "Multipart upload. Returns slug and /api/media/{slug} URL.";
  }

  ensureRequestsInFolder(admin, "08. Admin CMS & Legacy Academy", [
    {
      name: "List Academy Enrollments",
      method: "GET",
      apiPath: "/api/admin/academy/enrollments",
      query: "limit=30",
    },
    {
      name: "Inquiry Role Application Decision",
      method: "POST",
      apiPath: "/api/admin/inquiries/{{entityId}}/role-decision",
      body: '{\n  "decision": "APPROVE"\n}',
      description: "For CREATOR_ROLE inquiries linked to a userId + capability in metadata.",
    },
  ]);

  const superAdmin = findFolder(collection, "09. Super Admin & SEO");
  removeRequestByName(superAdmin, ["List Announcements"]);
  const listAcademyAdmins = superAdmin.item.find((i) => i.name === "List Academy Admins");
  if (listAcademyAdmins) {
    listAcademyAdmins.name = "Academy Admins (use Overview)";
    listAcademyAdmins.request.url = {
      raw: "{{baseUrl}}/api/super-admin/overview",
      host: ["{{baseUrl}}"],
      path: ["api", "super-admin", "overview"],
    };
    listAcademyAdmins.request.description =
      "Use overview for directory data. POST /api/super-admin/academy-admins creates an account.";
  }
  const listAcademies = superAdmin.item.find((i) =>
    ["List Academies", "Academies (use Overview)"].includes(i.name),
  );
  if (listAcademies) {
    listAcademies.name = "Academies (use Overview)";
    listAcademies.request.method = "GET";
    listAcademies.request.url = {
      raw: "{{baseUrl}}/api/super-admin/overview",
      host: ["{{baseUrl}}"],
      path: ["api", "super-admin", "overview"],
    };
    listAcademies.request.description =
      "Academy list is included in the overview payload. POST /api/super-admin/academies creates an academy.";
  }

  const createSeo = superAdmin.item.find((i) => i.name === "Create Location / Redirect");
  if (createSeo?.request?.body) {
    createSeo.request.body.raw =
      '{\n  "action": "redirect",\n  "data": {\n    "fromPath": "/old-path",\n    "toPath": "/new-path",\n    "statusCode": 308,\n    "isActive": true\n  }\n}';
  }
  const updateSeo = superAdmin.item.find((i) => i.name === "Update SEO Entry");
  if (updateSeo?.request?.body) {
    updateSeo.request.body.raw =
      '{\n  "action": "location",\n  "data": {\n    "isPublished": true\n  }\n}';
  }

  ensureRequestsInFolder(superAdmin, "09. Super Admin & SEO", [
    {
      name: "Search Users by Email",
      method: "GET",
      apiPath: "/api/super-admin/users",
      query: "email=student@example.com",
    },
    {
      name: "Get User Detail",
      method: "GET",
      apiPath: "/api/super-admin/users/{{userId}}",
    },
    {
      name: "Patch User Access (role)",
      method: "PATCH",
      apiPath: "/api/super-admin/users/{{userId}}/access",
      body:
        '{\n  "role": "ACADEMY_ADMIN",\n  "staffAcademyId": "{{entityId}}",\n  "reason": "Promoted via Postman",\n  "expectedUpdatedAt": "2026-01-01T00:00:00.000Z"\n}',
    },
    {
      name: "Patch User Capability Decision",
      method: "PATCH",
      apiPath: "/api/super-admin/users/{{userId}}/capabilities",
      body: '{\n  "capability": "SELLER",\n  "decision": "APPROVE"\n}',
    },
    {
      name: "Delete Location or Redirect",
      method: "DELETE",
      apiPath: "/api/super-admin/seo/{{entityId}}",
      query: "type=redirect",
      description: "Requires ?type=location or ?type=redirect",
    },
  ]);

  if (!collection.variable.some((v) => v.key === "userId")) {
    collection.variable.push({
      key: "userId",
      value: "00000000-0000-4000-8000-000000000000",
      type: "string",
    });
  }
  if (!collection.variable.some((v) => v.key === "googleIdToken")) {
    collection.variable.push({
      key: "googleIdToken",
      value: "REPLACE_WITH_GOOGLE_ID_TOKEN",
      type: "string",
    });
  }

  const codebase = collectCodebaseEndpoints();
  const requests = collectCollectionRequests(collection.item);
  const codeKeys = new Set(codebase.map(key));
  const collKeys = new Set(requests.map((r) => key({ method: r.method, path: r.path })));

  const missingInCollection = codebase.filter((e) => !collKeys.has(key(e)));
  const extraInCollection = [...collKeys].filter((k) => !codeKeys.has(k));

  const routeCount = codebase.length;
  const requestCount = requests.length;
  const folderCount = collection.item.length;

  collection.info.name = `Veyomint Full-Stack API Collection (${routeCount} route handlers)`;
  collection.info.description = `Complete Postman v2.1 collection for Veyomint (veyomint.com, store.veyomint.com, Academy, Admin, and Super Admin). ${folderCount} folders, ${requestCount} requests covering ${routeCount} exported HTTP handlers under src/app/api. Import with veyomint.local or veyomint.prod environment. Login once to store the HttpOnly veyomint_session cookie in Postman Cookie Jar. Regenerate gaps with: node scripts/sync-postman-collection.mjs`;

  fs.writeFileSync(COLLECTION_PATH, `${JSON.stringify(collection, null, 2)}\n`, "utf8");

  return { routeCount, requestCount, folderCount, missingInCollection, extraInCollection };
}

const codebase = collectCodebaseEndpoints();
let result = updateCollection();
const collection = JSON.parse(fs.readFileSync(COLLECTION_PATH, "utf8"));
result = {
  ...result,
  requestCountAfter: collectCollectionRequests(collection.item).length,
  missingAfter: collectCodebaseEndpoints().filter(
    (e) =>
      !new Set(collectCollectionRequests(collection.item).map((r) => key({ method: r.method, path: r.path }))).has(
        key(e),
      ),
  ),
};

console.log(
  JSON.stringify(
    {
      routeHandlers: result.routeCount,
      requests: result.requestCountAfter,
      folders: result.folderCount,
      missingInCollection: result.missingAfter.map((e) => key(e)),
      staleExtraPaths: result.extraInCollection.slice(0, 20),
    },
    null,
    2,
  ),
);

if (result.missingAfter.length > 0) {
  console.warn(`Warning: ${result.missingAfter.length} handler(s) still not represented in Postman.`);
}
/**
 * Audit-only helper: regenerates 03-REQUIREMENT-TRACEABILITY-MATRIX.md
 * Run: node docs/audits/student-buyer-flow/generate-rtm.mjs
 */
import { writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const dir = dirname(fileURLToPath(import.meta.url));

/** @type {Array<{id:string,screen:string,req:string,status:string,rt:string,evidence:string,gap:string,priority:string,action:string}>} */
const rows = [
  // Group A
  ["A01","Shared","Consistent authenticated navigation","INCONSISTENT","NOT RUN","Academy header vs AccountShell — GAP-SB-009","GAP-SB-009","P2","Shared sub-nav strip"],
  ["A02","Shared","Consistent compact authenticated footer","INCONSISTENT","NOT RUN","Account has no footer; Academy full SiteFooter","GAP-SB-009","P2","Compact auth footer token"],
  ["A03","Shared","Correct active navigation state","BUG CONFIRMED","NOT RUN","AccountShell.navClass — GAP-SB-003","GAP-SB-003","P1","Exact match for /account"],
  ["A04","Shared","Clear navigation Academy/Store/Account","PARTIALLY IMPLEMENTED","NOT RUN","Per-page links; post-login.ts","—","P2","Cross-links audit"],
  ["A05","Shared","Preserve public website navigation","IMPLEMENTED","PASSED","SiteHeader public routes; e2e smoke","—","—","No change"],
  ["A06","Shared","Remove marketing from account pages","PARTIALLY IMPLEMENTED","NOT RUN","Account lacks full footer; Academy has marketing CTA on dashboard","GAP-SB-009","P2","Reduce dashboard Browse CTA prominence"],
  ["A07","Shared","Breadcrumbs and back navigation","PARTIALLY IMPLEMENTED","NOT RUN","Course workspace ← My Courses link; billing ← link","—","P3","Extend breadcrumbs"],
  ["A08","Shared","Reuse shared account functionality","IMPLEMENTED","NOT RUN","AccountProfileClient + StudentProfileClient securityOnly","—","—","Keep pattern"],
  // Group B
  ["B01","S01","Compact welcome section","PARTIALLY IMPLEMENTED","NOT RUN","Large typographic header dashboard/page.tsx","—","P2","Tighten spacing"],
  ["B02","S01","Avoid prominent email display","PARTIALLY IMPLEMENTED","NOT RUN","Signed in as email line 66","GAP-SB-013","P3","Move to settings"],
  ["B03","S01","Accurate enrolled course count","IMPLEMENTED","NOT RUN","enrollments.length stat","—","—","—"],
  ["B04","S01","Accurate pending invoice count","IMPLEMENTED","NOT RUN","feeInvoice count PENDING or OVERDUE","—","—","—"],
  ["B05","S01","Accurate announcement count","IMPLEMENTED","NOT RUN","announcements.length stat & section","—","—","—"],
  ["B06","S01","Consistent summary card design","IMPLEMENTED","NOT RUN","AdminStatCard grid","—","P2","Align with account overview"],
  ["B07","S01","Consistent course card design","IMPLEMENTED","NOT RUN","Course cards; linked title provides name","—","—","—"],
  ["B08","S01","Clear course navigation CTA","IMPLEMENTED","NOT RUN","Card links to dashboard/slug","—","—","—"],
  ["B09","S01","Reuse course progress on dashboard","PARTIALLY IMPLEMENTED","NOT RUN","Lesson count only, no %","GAP-SB-012","P2","Surface progress"],
  ["B10","S01","Resume learning","MISSING","NOT RUN","No continue CTA","GAP-SB-012","P2","Deep link last lesson"],
  ["B11","S01","Nearest upcoming class on dashboard","MISSING","NOT RUN","Not on overview","GAP-SB-012","P2","Query next session"],
  ["B12","S01","Preserve quick actions","IMPLEMENTED","NOT RUN","billing, profile, store links","—","—","—"],
  ["B13","S01","Loading/empty/error states","PARTIALLY IMPLEMENTED","NOT RUN","Empty enrollments yes; no loading.tsx on dashboard","—","P2","Skeletons"],
  // Group C
  ["C01","S02","Learning-focused hierarchy","IMPLEMENTED","NOT RUN","Workspace sections ordered","—","P2","Minor polish"],
  ["C02","S02","Instructor and batch info","IMPLEMENTED","NOT RUN","batch + course fields","—","—","—"],
  ["C03","S02","Correct upcoming class filtering","BUG CONFIRMED","NOT RUN","Status-only filter","GAP-SB-001","P1","Time-based filter"],
  ["C04","S02","Session date/time/timezone","PARTIALLY IMPLEMENTED","NOT RUN","formatSessionDate Asia/Kolkata","GAP-SB-001","P1","Filter past"],
  ["C05","S02","Correct session status","PARTIALLY IMPLEMENTED","NOT RUN","Displays DB status as-is","GAP-SB-001","P1","Auto-complete past"],
  ["C06","S02","Authorized meeting links","IMPLEMENTED","NOT RUN","requireEnrolledStudent before load","—","—","—"],
  ["C07","S02","Lesson completion and progress","IMPLEMENTED","NOT RUN","TOGGLE_LESSON manual","GAP-SB-008","—","Accept manual"],
  ["C08","S02","Attendance empty state","PARTIALLY IMPLEMENTED","NOT RUN","0/0 without copy","GAP-SB-005","P2","Empty message"],
  ["C09","S02","Certificate eligibility","IMPLEMENTED","NOT RUN","certificate in workspace","—","NOT VERIFIED","Needs data"],
  ["C10","S02","Accessible curriculum","PARTIALLY IMPLEMENTED","NOT RUN","Checkboxes in interactive component","—","P2","Keyboard labels"],
  ["C11","S02","Consistent community components","IMPLEMENTED","NOT RUN","WhatsApp/Telegram cards","—","—","—"],
  ["C12","S02","WhatsApp/Telegram access","IMPLEMENTED","NOT RUN","Gated in repo loader","—","—","—"],
  ["C13","S02","Support form validation","IMPLEMENTED","NOT RUN","Zod on API; client errors","—","—","—"],
  ["C14","S02","Duplicate support prevention","PARTIALLY IMPLEMENTED","NOT RUN","busy flag only","—","P3","Debounce/submit lock"],
  ["C15","S02","Loading/empty/error states","PARTIALLY IMPLEMENTED","NOT RUN","Section empties; no page skeleton","—","P2","—"],
  // Group D
  ["D01","S03","Accurate invoice records","IMPLEMENTED","NOT RUN","feeInvoice findMany","—","—","—"],
  ["D02","S03","Accurate receipt records","IMPLEMENTED","NOT RUN","order findMany","—","—","—"],
  ["D03","S03","Invoice/receipt relationships","PARTIALLY IMPLEMENTED","NOT RUN","Separate models","GAP-SB-004","P3","UX copy"],
  ["D04","S03","Amounts and statuses","IMPLEMENTED","NOT RUN","formatMinorCurrency + status badges","—","—","—"],
  ["D05","S03","Pending invoice calculations","IMPLEMENTED","NOT RUN","Same query as dashboard count","—","—","—"],
  ["D06","S03","Individual invoice download","MISSING","NOT RUN","No download action","GAP-SB-011","P2","PDF or print row"],
  ["D07","S03","Individual receipt download","MISSING","NOT RUN","Print all only","GAP-SB-011","P2","Per-order print"],
  ["D08","S03","Correct print layout","PARTIALLY IMPLEMENTED","NOT RUN","No @media print","GAP-SB-002","P1","Print CSS"],
  ["D09","S03","Readable print typography","PARTIALLY IMPLEMENTED","NOT RUN","Dark theme prints as-is","GAP-SB-002","P1","Print colors"],
  ["D10","S03","Hide marketing in print","MISSING","NOT RUN","Header/footer print","GAP-SB-002","P1","print:hidden regions"],
  ["D11","S03","Correct print pagination","NOT VERIFIED","NOT RUN","Not tested in browser","GAP-SB-002","P2","Print QA"],
  ["D12","S03","Authorized billing access","IMPLEMENTED","NOT RUN","requireUser + userId filter","—","—","—"],
  // Group E
  ["E01","S04","Accurate personal information","IMPLEMENTED","NOT RUN","account/profile + PATCH API","—","—","—"],
  ["E02","S04","Required/optional fields","PARTIALLY IMPLEMENTED","NOT RUN","name required; many optional","—","P3","Label optional"],
  ["E03","S04","Field validation","PARTIALLY IMPLEMENTED","NOT RUN","Zod on API boundary","—","P2","Client hints"],
  ["E04","S04","Email verification behavior","IMPLEMENTED","NOT RUN","Email disabled in form","—","—","—"],
  ["E05","S04","Mobile validation","PARTIALLY IMPLEMENTED","NOT RUN","Free text phone","—","P2","E.164 optional"],
  ["E06","S04","Country usability","PARTIALLY IMPLEMENTED","NOT RUN","Plain text input","—","P3","Country select"],
  ["E07","S04","Profile picture validation","PARTIALLY IMPLEMENTED","NOT RUN","URL string only","—","P2","URL verify"],
  ["E08","S04","Profile update feedback","IMPLEMENTED","NOT RUN","msg/err in AccountProfileClient","—","—","—"],
  ["E09","S04","Landing preference terminology","PARTIALLY IMPLEMENTED","NOT RUN","AccountInterestsClient copy","—","P2","Clearer labels"],
  ["E10","S04","Preference persistence","IMPLEMENTED","NOT RUN","PATCH interests / customerRole","—","—","—"],
  ["E11","S04","Preferences don't change access","IMPLEMENTED","NOT RUN","Copy + post-login routing only","—","—","—"],
  ["E12","S04","Current password validation","IMPLEMENTED","NOT RUN","CHANGE_PASSWORD action","—","—","—"],
  ["E13","S04","New password validation","IMPLEMENTED","NOT RUN","Server auth schema","—","—","—"],
  ["E14","S04","Password confirmation","PARTIALLY IMPLEMENTED","NOT RUN","No confirm field in UI","—","P2","Add confirm"],
  ["E15","S04","Password visibility controls","MISSING","NOT RUN","type=password only","GAP-SB-015","P3","Toggle"],
  ["E16","S04","Revoke other sessions","IMPLEMENTED","NOT RUN","revokeOtherSessions checkbox","—","—","—"],
  ["E17","S04","No duplicate profile/settings","INCONSISTENT","NOT RUN","settings → profile link","GAP-SB-006","P2","Consolidate"],
  // Group F
  ["F01","S05","Purchased asset listing","IMPLEMENTED","NOT RUN","getBuyerStoreLicenses","—","—","—"],
  ["F02","S05","Download empty state","IMPLEMENTED","NOT RUN","store/account empty card","—","—","—"],
  ["F03","S05","License status","IMPLEMENTED","NOT RUN","revoked/quota badges","—","—","—"],
  ["F04","S05","License authorization","IMPLEMENTED","NOT RUN","download route owner check","—","—","—"],
  ["F05","S05","Expired/revoked restrictions","IMPLEMENTED","NOT RUN","isRevoked + order PAID","—","—","—"],
  ["F06","S05","Unauthorized download prevention","IMPLEMENTED","NOT RUN","403 ForbiddenError","—","—","—"],
  ["F07","S05","Clear download actions","IMPLEMENTED","NOT RUN","Download File CTA","—","—","—"],
  ["F08","S05","Download error handling","PARTIALLY IMPLEMENTED","NOT RUN","prepared file message","—","P2","User-facing errors"],
  ["F09","S05","Consistent account navigation","INCONSISTENT","NOT RUN","redirect from /account/downloads","GAP-SB-010","P2","Align sidebar"],
  // Group G
  ["G01","S06","Shared account identity","IMPLEMENTED","NOT RUN","AccountShell name + caps","—","—","—"],
  ["G02","S06","Student/Buyer role presentation","IMPLEMENTED","NOT RUN","CAPABILITY_LABELS active","—","—","—"],
  ["G03","S06","Relevant overview actions","IMPLEMENTED","NOT RUN","quick links","—","—","—"],
  ["G04","S06","Prioritize enrollments/purchases","PARTIALLY IMPLEMENTED","NOT RUN","Links only, no widgets","—","P2","Cards"],
  ["G05","S06","Correct sidebar navigation","IMPLEMENTED","NOT RUN","AccountShell nav","—","—","—"],
  ["G06","S06","Correct active route indication","BUG CONFIRMED","NOT RUN","GAP-SB-003","GAP-SB-003","P1","Fix navClass"],
  ["G07","S06","Separate info vs security","INCONSISTENT","NOT RUN","settings stub","GAP-SB-006","P2","Merge/hide"],
  ["G08","S06","Reuse preference functionality","IMPLEMENTED","NOT RUN","AccountInterests on profile","—","—","—"],
  ["G09","S06","Remove nonfunctional placeholders","PARTIALLY IMPLEMENTED","NOT RUN","Coming soon cards","GAP-SB-007","P3","Hide"],
  ["G10","S06","Preserve orders/downloads/inquiries routes","INCONSISTENT","NOT RUN","redirects to store account","GAP-SB-010","P2","Dedicated pages or labels"],
  // Group H
  ["H01","Shared","Brand colors","IMPLEMENTED","NOT RUN","CSS variables globals.css","—","P2","—"],
  ["H02","Shared","Typography","IMPLEMENTED","NOT RUN","Inter + JetBrains","—","—","—"],
  ["H03","Shared","Page width","PARTIALLY IMPLEMENTED","NOT RUN","max-w-7xl vs max-w-6xl","—","P2","Unify"],
  ["H04","Shared","Card padding","PARTIALLY IMPLEMENTED","NOT RUN","Mixed p-5/p-6/p-8","—","P2","Token"],
  ["H05","Shared","Section spacing","PARTIALLY IMPLEMENTED","NOT RUN","mt-20 vs mt-8","—","P2","—"],
  ["H06","Shared","Card radius","IMPLEMENTED","NOT RUN","rounded-2xl dominant","—","—","—"],
  ["H07","Shared","Button hierarchy","PARTIALLY IMPLEMENTED","NOT RUN","accent-creative primary","—","P2","—"],
  ["H08","Shared","Iconography","IMPLEMENTED","NOT RUN","lucide-react","—","—","—"],
  ["H09","Shared","Form controls","PARTIALLY IMPLEMENTED","NOT RUN","INPUT_CLASS patterns differ","—","P2","—"],
  ["H10","Shared","Status indicators","IMPLEMENTED","NOT RUN","badges ENROLLMENT/order status","—","—","—"],
  ["H11","Shared","Reusable loading states","PARTIALLY IMPLEMENTED","NOT RUN","academy/loading.tsx exists; account sparse","—","P2","—"],
  ["H12","Shared","Reusable empty states","PARTIALLY IMPLEMENTED","NOT RUN","Per-page copy","—","P2","Component"],
  ["H13","Shared","Reusable error states","PARTIALLY IMPLEMENTED","NOT RUN","academy/error.tsx","—","P2","—"],
  ["H14","Shared","Minimal decorative elements","PARTIALLY IMPLEMENTED","NOT RUN","PageBackdrop on academy","—","P3","—"],
  ["H15","Shared","Visual hierarchy","PARTIALLY IMPLEMENTED","NOT RUN","Varies by screen","—","P2","—"],
  ["H16","Shared","Preserve logo/course art","IMPLEMENTED","NOT RUN","OptimizedImage thumbnails","—","—","—"],
  // Group I
  ["I01","S01","320px layout","NOT VERIFIED","NOT RUN","Not exercised","GAP-SB-017","P2","Manual QA"],
  ["I02","S01","375-430px mobile","NOT VERIFIED","NOT RUN","e2e 360px public only","GAP-SB-017","P2","Playwright auth"],
  ["I03","S01","768px tablet","NOT VERIFIED","NOT RUN","—","GAP-SB-017","P2","—"],
  ["I04","S01","1024px laptop","NOT VERIFIED","NOT RUN","—","GAP-SB-017","P2","—"],
  ["I05","S01","1440-1920 desktop","NOT VERIFIED","NOT RUN","—","GAP-SB-017","P2","—"],
  ["I06","Shared","No horizontal overflow","PARTIALLY IMPLEMENTED","PASSED","e2e smoke 360px homepage only","—","P2","Student pages"],
  ["I07","Shared","Long name/title handling","PARTIALLY IMPLEMENTED","NOT RUN","Limited truncate audit","—","P3","—"],
  ["I08","Shared","Touch targets","PARTIALLY IMPLEMENTED","NOT RUN","Many h-10/h-11 controls","—","P2","Audit menus"],
  ["I09","Shared","Keyboard navigation","PARTIALLY IMPLEMENTED","NOT RUN","Native links/forms","—","P2","Modals"],
  ["I10","Shared","Focus indicators","PARTIALLY IMPLEMENTED","NOT RUN","Tailwind defaults","—","P2","—"],
  ["I11","Shared","WCAG AA contrast","NOT VERIFIED","NOT RUN","Dark theme not automat","—","P2","axe pass"],
  ["I12","Shared","Form labels","IMPLEMENTED","NOT RUN","label elements present","—","—","—"],
  ["I13","Shared","Image alt text","PARTIALLY IMPLEMENTED","NOT RUN","Card link text vs decorative thumb; case-by-case","GAP-SB-014","P3","Audit only if SR gap"],
  ["I14","Shared","200% zoom","NOT VERIFIED","NOT RUN","—","—","P3","—"],
  ["I15","Shared","Reduced motion","PARTIALLY IMPLEMENTED","NOT RUN","RollingText on dashboard","—","P3","prefers-reduced-motion"],
  // Group J
  ["J01","Shared","Auth on protected routes","IMPLEMENTED","PASSED","e2e redirect dashboard","—","—","—"],
  ["J02","S02","Student course authorization","IMPLEMENTED","PASSED","academy-workspace.test.ts","—","—","—"],
  ["J03","S02","Batch resource authorization","IMPLEMENTED","NOT RUN","batch filter in repo","—","—","—"],
  ["J04","S02","Lesson access authorization","IMPLEMENTED","NOT RUN","enrollment gate","—","—","—"],
  ["J05","S03","Billing document authorization","IMPLEMENTED","NOT RUN","userId scoped queries","—","—","—"],
  ["J06","S05","License ownership validation","IMPLEMENTED","NOT RUN","download route","—","—","—"],
  ["J07","Shared","IDOR protection","IMPLEMENTED","NOT RUN","UUID + ownership checks","—","—","—"],
  ["J08","Shared","Server-side validation","IMPLEMENTED","NOT RUN","Zod on APIs","—","—","—"],
  ["J09","Shared","Expired sessions","IMPLEMENTED","NOT RUN","session.ts validation","—","—","—"],
  ["J10","Shared","Loading/network errors","PARTIALLY IMPLEMENTED","NOT RUN","Client fetch patterns vary","—","P2","—"],
  ["J11","Shared","Duplicate API requests","PARTIALLY IMPLEMENTED","NOT RUN","No audit of React strict/double","—","P3","—"],
  ["J12","S01","Thumbnail loading","IMPLEMENTED","NOT RUN","OptimizedImage ImageKit","—","—","—"],
  ["J13","Shared","No console errors","BLOCKED","NOT RUN","No authed browser session","GAP-SB-018","P2","Playwright"],
  ["J14","Shared","Payment/enrollment reliability","IMPLEMENTED","NOT RUN","billing.test.ts","—","—","—"],
  ["J15","Shared","Existing test coverage","PARTIALLY IMPLEMENTED","PASSED","11 related vitest pass","—","P1","Expand"],
  ["J16","Shared","Regression tests student/buyer","MISSING","NOT RUN","No dedicated e2e","—","P1","Playwright flows"],
];

const header = `# 03 — Requirement Traceability Matrix

**Requirements:** 131 (Groups A–J). **Generated:** audit artifact; regenerate via \`node docs/audits/student-buyer-flow/generate-rtm.mjs\`.

| Requirement ID | Screen | Requirement | Implementation Status | Runtime Verification | Evidence | Gap ID | Priority | Recommended Action |
|----------------|--------|-------------|----------------------|----------------------|----------|--------|----------|-------------------|
`;

const body = rows
  .map(
    ([id, screen, req, status, rt, ev, gap, pri, act]) =>
      `| ${id} | ${screen} | ${req} | ${status} | ${rt} | ${ev} | ${gap} | ${pri} | ${act} |`,
  )
  .join("\n");

writeFileSync(join(dir, "03-REQUIREMENT-TRACEABILITY-MATRIX.md"), header + body + "\n");
console.log("Wrote", rows.length, "rows");
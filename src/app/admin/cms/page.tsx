import { CreatorApplicationStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import {
  brandSettingsSchema,
  contactSettingsSchema,
  marketingTrustSchema,
} from "@/modules/cms/cms.types";
import { AdminCmsClient } from "@/components/admin/AdminCmsClient";

export const dynamic = "force-dynamic";

export default async function AdminCmsPage() {
  const [
    inquiries,
    creatorApplications,
    jobApplications,
    settingsRows,
    services,
    products,
    projects,
    blogPosts,
    teamMembers,
    jobs,
    faqs,
  ] = process.env.DATABASE_URL
    ? await Promise.all([
        prisma.contactInquiry.findMany({
          where: {
            inquiryType: {
              notIn: ["voice_artist_application", "script_writer_application"],
            },
          },
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
          take: 30,
          select: {
            id: true,
            name: true,
            email: true,
            inquiryType: true,
            message: true,
            status: true,
            adminNotes: true,
            createdAt: true,
          },
        }),
        prisma.creatorApplication.findMany({
          where: { status: CreatorApplicationStatus.PENDING },
          orderBy: [{ createdAt: "desc" }],
          take: 30,
          select: {
            id: true,
            roleType: true,
            status: true,
            name: true,
            email: true,
            phone: true,
            languages: true,
            stylesOrGenres: true,
            expectedRate: true,
            sampleUrl: true,
            portfolioUrl: true,
            bio: true,
            avatarMediaSlug: true,
            createdAt: true,
          },
        }),
        prisma.jobApplication.findMany({
          orderBy: [{ createdAt: "desc" }],
          take: 20,
          select: {
            id: true,
            applicantName: true,
            applicantEmail: true,
            portfolioUrl: true,
            message: true,
            status: true,
            createdAt: true,
            job: { select: { title: true, slug: true } },
          },
        }),
        prisma.siteSetting.findMany({
          where: { key: { in: ["brand", "contact", "marketing_trust"] } },
          select: { key: true, value: true },
        }),
        prisma.service.count(),
        prisma.product.count(),
        prisma.project.count(),
        prisma.blogPost.count(),
        prisma.teamMember.count(),
        prisma.jobPosting.count(),
        prisma.faq.count(),
      ])
    : [[], [], [], [], 0, 0, 0, 0, 0, 0, 0];

  const settingsMap = new Map(settingsRows.map((row) => [row.key, row.value]));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Website CMS</h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Manage Studios, Products &amp; Privacy Policies, Portfolio Projects, Blog, Team, Careers, FAQs, Leads, and Site Settings.
        </p>
      </div>
      <AdminCmsClient
        inquiries={inquiries.map((i) => ({ ...i, createdAt: i.createdAt.toISOString() }))}
        creatorApplications={creatorApplications.map((a) => ({
          ...a,
          createdAt: a.createdAt.toISOString(),
        }))}
        jobApplications={jobApplications.map((a) => ({
          ...a,
          createdAt: a.createdAt.toISOString(),
        }))}
        initialSettings={{
          brand: brandSettingsSchema.parse(settingsMap.get("brand") ?? {}),
          contact: contactSettingsSchema.parse(settingsMap.get("contact") ?? {}),
          marketingTrust: marketingTrustSchema.parse(settingsMap.get("marketing_trust") ?? {}),
        }}
        counts={{ services, products, projects, blogPosts, teamMembers, jobs, faqs }}
      />
    </div>
  );
}

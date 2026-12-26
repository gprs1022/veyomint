import { SiteHeader } from "@/components/layout/SiteHeader";
import { PageBackdrop } from "@/components/layout/PageBackdrop";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildOrganizationGraphJsonLd } from "@/lib/seo/schema";
import { VEYOMINT_CONTACT_EMAIL } from "@/lib/contact-email";
import { getBrandAndContactSettings } from "@/modules/cms/cms.repo";

export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let email = VEYOMINT_CONTACT_EMAIL;
  let whatsapp: string | undefined = "+91 74711 78742";

  try {
    const { contact } = await getBrandAndContactSettings();
    if (contact.businessEmail) email = contact.businessEmail;
    if (contact.whatsappDisplayNumber) whatsapp = contact.whatsappDisplayNumber;
  } catch {
    // Fallback cleanly when database is unavailable during static build steps
  }

  return (
    <div className="flex min-h-screen flex-col">
      <JsonLd
        data={buildOrganizationGraphJsonLd({
          email,
          telephone: whatsapp,
          locality: "Noida, Uttar Pradesh",
        })}
      />
      <SiteHeader />
      <div className="relative isolate flex-1">
        <PageBackdrop />
        {children}
      </div>
      <SiteFooter />
    </div>
  );
}

import { SiteHeader } from "@/components/layout/SiteHeader";
import { PageBackdrop } from "@/components/layout/PageBackdrop";
import { SiteFooter } from "@/components/layout/SiteFooter";

export default function AcademyLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <div className="relative isolate flex-1">
        <PageBackdrop />
        {children}
      </div>
      <SiteFooter />
    </div>
  );
}
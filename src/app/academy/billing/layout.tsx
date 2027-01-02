import { AuthenticatedWorkspaceFrame } from "@/components/account/AuthenticatedWorkspaceFrame";

export default function AcademyBillingWorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthenticatedWorkspaceFrame loginCallbackPath="/academy/billing">
      {children}
    </AuthenticatedWorkspaceFrame>
  );
}
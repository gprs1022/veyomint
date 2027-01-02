import { AuthenticatedWorkspaceFrame } from "@/components/account/AuthenticatedWorkspaceFrame";

export default function AcademyDashboardWorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthenticatedWorkspaceFrame loginCallbackPath="/academy/dashboard">
      {children}
    </AuthenticatedWorkspaceFrame>
  );
}
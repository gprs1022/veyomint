import { AuthenticatedWorkspaceFrame } from "@/components/account/AuthenticatedWorkspaceFrame";

export default function StoreAccountWorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthenticatedWorkspaceFrame loginCallbackPath="/store/account">{children}</AuthenticatedWorkspaceFrame>
  );
}
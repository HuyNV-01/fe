import { SocketProvider } from "@/components/socket-provider";
import { WorkspaceAppShell } from "@/components/workspace-shell/workspace-app-shell";
import AuthGuard from "@/lib/stores/auth-guard";
import type { TProps } from "@/types";

export default function DashboardLayout({ children }: TProps) {
  return (
    <AuthGuard>
      <SocketProvider>
        <WorkspaceAppShell>{children}</WorkspaceAppShell>
      </SocketProvider>
    </AuthGuard>
  );
}

/** biome-ignore-all lint/a11y/useKeyWithClickEvents: <explanation> */
/** biome-ignore-all lint/a11y/noStaticElementInteractions: <explanation> */
"use client";

import { type ReactNode, useEffect } from "react";
import { useTranslations } from "next-intl";
import { X } from "lucide-react";
import { GlassIconButton } from "@/components/toolkit";
import { usePathname, useRouter } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { usePermissionStore } from "@/lib/stores/iam/use-permission-store";
import { useAutomationOrchestrationStore } from "@/lib/stores/automation-orchestration/use-automation-orchestration-store";
import { useWorkspaceShellStore } from "@/lib/stores/workspace-shell/use-workspace-shell-store";
import {
  WORKSPACE_APP_REGISTRY,
  resolveWorkspaceAppByPath,
  stripLocalePrefix,
} from "@/types/workspace-shell";
import { AppWorkspaceSwitcher } from "./app-workspace-switcher";
import { WorkspaceModuleSidebar } from "./workspace-module-sidebar";

interface WorkspaceAppShellProps {
  children: ReactNode;
}

export function WorkspaceAppShell({ children }: WorkspaceAppShellProps) {
  const t = useTranslations("WorkspaceShell");
  const pathname = usePathname();
  const router = useRouter();
  const normalizedPath = stripLocalePrefix(pathname || "/");
  const resolvedAppId = resolveWorkspaceAppByPath(normalizedPath);

  const activeShopId = usePermissionStore((s) => s.activeShopId);
  const fetchOverview = useAutomationOrchestrationStore((s) => s.fetchOverview);

  const isSidebarCollapsed = useWorkspaceShellStore(
    (s) => s.isSidebarCollapsed,
  );
  const isMobileDrawerOpen = useWorkspaceShellStore(
    (s) => s.isMobileDrawerOpen,
  );
  const toggleSidebarCollapsed = useWorkspaceShellStore(
    (s) => s.toggleSidebarCollapsed,
  );
  const setMobileDrawerOpen = useWorkspaceShellStore(
    (s) => s.setMobileDrawerOpen,
  );
  const setActiveAppId = useWorkspaceShellStore((s) => s.setActiveAppId);
  const recordRouteForApp = useWorkspaceShellStore((s) => s.recordRouteForApp);

  useEffect(() => {
    setActiveAppId(resolvedAppId);
    if (resolvedAppId && normalizedPath !== "/") {
      recordRouteForApp(resolvedAppId, normalizedPath);
    }
  }, [normalizedPath, recordRouteForApp, resolvedAppId, setActiveAppId]);

  useEffect(() => {
    if (activeShopId) {
      fetchOverview(activeShopId);
    }
  }, [activeShopId, fetchOverview]);

  // Bind Alt+1..Alt+6 shortcuts so operators can switch between all 6 workspaces without lifting hands from keyboard
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
        return;
      }
      const num = Number(event.key);
      if (num >= 1 && num <= 6) {
        const targetApp = WORKSPACE_APP_REGISTRY.find(
          (app) => app.shortcutIndex === num,
        );
        if (targetApp) {
          event.preventDefault();
          const lastRoute =
            useWorkspaceShellStore.getState().lastVisitedRouteByApp[
              targetApp.id
            ];
          router.push(lastRoute || targetApp.defaultHref);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [router]);

  // Hide level-2 sidebar on full-bleed 3-column chat and onboarding routes to preserve horizontal workspace area
  const isFullBleedChatRoute =
    normalizedPath === "/chat" || normalizedPath.startsWith("/chat/");
  const isOnboardingRoute = normalizedPath.startsWith("/onboarding");
  const shouldShowModuleSidebar =
    Boolean(resolvedAppId) && !isFullBleedChatRoute && !isOnboardingRoute;

  if (isOnboardingRoute) {
    return <div className="w-full h-full min-h-0 flex-1">{children}</div>;
  }

  return (
    <div className="flex w-full h-full min-h-0 flex-1 overflow-hidden">
      <AppWorkspaceSwitcher className="hidden md:flex z-20" />

      {shouldShowModuleSidebar && resolvedAppId && (
        <WorkspaceModuleSidebar
          appId={resolvedAppId}
          collapsed={isSidebarCollapsed}
          onToggleCollapse={toggleSidebarCollapsed}
          className="hidden lg:flex z-20"
        />
      )}

      {isMobileDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex md:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="relative z-10 flex h-full max-w-[85vw] bg-white/95 dark:bg-slate-950/95 shadow-2xl">
            <AppWorkspaceSwitcher
              onSelectApp={() => setMobileDrawerOpen(false)}
            />
            {resolvedAppId && (
              <WorkspaceModuleSidebar
                appId={resolvedAppId}
                collapsed={false}
                onToggleCollapse={() => undefined}
                onNavigate={() => setMobileDrawerOpen(false)}
                className="w-60"
              />
            )}
            <div className="absolute top-2.5 right-2.5">
              <GlassIconButton
                size="sm"
                variant="ghost"
                color="neutral"
                aria-label={t("closeDrawer")}
                tooltip={t("closeDrawer")}
                icon={<X className="w-4 h-4" />}
                onClick={() => setMobileDrawerOpen(false)}
              />
            </div>
          </div>
        </div>
      )}

      <main
        className={cn(
          "flex-1 min-w-0 min-h-0 h-full",
          isFullBleedChatRoute
            ? "overflow-hidden"
            : "overflow-y-auto overflow-x-hidden",
        )}
      >
        {children}
      </main>
    </div>
  );
}

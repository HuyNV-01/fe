"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import {
  Bot,
  LayoutGrid,
  MessageSquare,
  Settings,
  ShoppingBag,
  Users,
  Wallet,
} from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { useChatStore } from "@/lib/stores/chat/use-chat-store";
import { useAutomationOrchestrationStore } from "@/lib/stores/automation-orchestration/use-automation-orchestration-store";
import { useWorkspaceShellStore } from "@/lib/stores/workspace-shell/use-workspace-shell-store";
import {
  WORKSPACE_APP_REGISTRY,
  resolveWorkspaceAppByPath,
  stripLocalePrefix,
  type WorkspaceAppId,
} from "@/types/workspace-shell";

const APP_ICON_MAP: Record<WorkspaceAppId, typeof MessageSquare> = {
  INBOX_APP: MessageSquare,
  POS_OMS_APP: ShoppingBag,
  AUTOMATION_APP: Bot,
  CRM_APP: Users,
  FINANCE_APP: Wallet,
  ADMIN_APP: Settings,
};

interface AppWorkspaceSwitcherProps {
  onSelectApp?: () => void;
  className?: string;
}

export function AppWorkspaceSwitcher({
  onSelectApp,
  className,
}: AppWorkspaceSwitcherProps) {
  const t = useTranslations("WorkspaceShell");
  const pathname = usePathname();
  const normalizedPath = stripLocalePrefix(pathname || "/");
  const activeAppId = resolveWorkspaceAppByPath(normalizedPath);

  const lastVisitedRouteByApp = useWorkspaceShellStore(
    (s) => s.lastVisitedRouteByApp,
  );
  const setActiveAppId = useWorkspaceShellStore((s) => s.setActiveAppId);
  const conversations = useChatStore((s) => s.conversations);
  const overview = useAutomationOrchestrationStore((s) => s.overview);

  const totalUnread = useMemo(
    () =>
      conversations.reduce(
        (sum, conv) => sum + Math.max(0, Number(conv.unreadCount || 0)),
        0,
      ),
    [conversations],
  );

  const isCommandCenterActive = normalizedPath === "/";

  return (
    <aside
      aria-label={t("switcherAriaLabel")}
      className={cn(
        "flex flex-col items-center w-16 shrink-0 py-3 px-1.5 gap-2",
        "border-r border-white/25 dark:border-white/10",
        "bg-white/60 dark:bg-slate-950/55 backdrop-blur-md",
        className,
      )}
    >
      <Link
        href="/"
        onClick={() => {
          setActiveAppId(null);
          onSelectApp?.();
        }}
        title={t("commandCenterTooltip")}
        className={cn(
          "group relative flex flex-col items-center justify-center w-12 h-12 rounded-2xl transition-all duration-200",
          isCommandCenterActive
            ? "bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25"
            : "text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-white/10",
        )}
      >
        <LayoutGrid className="w-5 h-5" />
        <span className="text-[10px] font-semibold leading-none mt-1 truncate max-w-[44px]">
          {t("homeShort")}
        </span>
      </Link>

      <div className="w-8 h-px bg-slate-300/60 dark:bg-white/15 my-0.5" />

      <div className="flex-1 flex flex-col items-center gap-2 overflow-y-auto no-scrollbar w-full">
        {WORKSPACE_APP_REGISTRY.map((app) => {
          const Icon = APP_ICON_MAP[app.id];
          const isActive = activeAppId === app.id;
          const targetHref = lastVisitedRouteByApp[app.id] || app.defaultHref;

          let badgeCount = 0;
          if (app.id === "INBOX_APP") {
            badgeCount = totalUnread;
          } else if (app.id === "AUTOMATION_APP" && overview) {
            badgeCount = overview.onlineAiAgents;
          }

          return (
            <Link
              key={app.id}
              href={targetHref}
              onClick={() => {
                setActiveAppId(app.id);
                onSelectApp?.();
              }}
              title={`${t(app.titleKey)} (Alt+${app.shortcutIndex})`}
              className={cn(
                "group relative flex flex-col items-center justify-center w-12 h-12 rounded-2xl transition-all duration-200",
                isActive
                  ? cn(
                      "bg-gradient-to-br text-white shadow-md",
                      app.accentClass,
                    )
                  : "text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-white/10",
              )}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute -left-1.5 top-2.5 bottom-2.5 w-1 rounded-r-full bg-blue-600 dark:bg-blue-400"
                />
              )}
              <Icon className="w-5 h-5 shrink-0" />
              <span className="text-[10px] font-semibold leading-none mt-1 truncate max-w-[44px]">
                {t(app.shortLabelKey)}
              </span>

              {badgeCount > 0 && (
                <span
                  className={cn(
                    "absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full",
                    "text-[10px] font-bold flex items-center justify-center leading-none",
                    app.id === "INBOX_APP"
                      ? "bg-rose-500 text-white shadow-sm"
                      : "bg-emerald-500 text-white shadow-sm",
                  )}
                >
                  {badgeCount > 99 ? "99+" : badgeCount}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </aside>
  );
}

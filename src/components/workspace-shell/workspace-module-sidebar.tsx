"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import {
  Activity,
  ArrowLeftRight,
  Award,
  BadgeDollarSign,
  Barcode,
  Bot,
  Box,
  Boxes,
  ClipboardList,
  Clock,
  Factory,
  FileSearch,
  Filter,
  GitBranch,
  Layers,
  LifeBuoy,
  Megaphone,
  MessageSquare,
  PackageCheck,
  PanelLeftClose,
  PanelLeftOpen,
  PieChart,
  Plug,
  Radio,
  RefreshCw,
  RotateCcw,
  Scale,
  Settings,
  Shield,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Store,
  Tags,
  TrendingUp,
  Truck,
  UserCog,
  Users,
  Wallet,
  Warehouse,
  Workflow,
  Zap,
} from "lucide-react";
import { GlassIconButton, TruncatedText } from "@/components/toolkit";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { useChatStore } from "@/lib/stores/chat/use-chat-store";
import { usePermissionStore } from "@/lib/stores/iam/use-permission-store";
import { useAutomationOrchestrationStore } from "@/lib/stores/automation-orchestration/use-automation-orchestration-store";
import {
  getWorkspaceAppDefinition,
  stripLocalePrefix,
  type WorkspaceAppId,
  type WorkspaceSidebarNavItem,
} from "@/types/workspace-shell";

const NAV_ICON_MAP: Record<
  WorkspaceSidebarNavItem["iconName"],
  typeof MessageSquare
> = {
  MessageSquare,
  Layers,
  Radio,
  Store,
  ShoppingBag,
  PackageCheck,
  Truck,
  LifeBuoy,
  RotateCcw,
  RefreshCw,
  Scale,
  Box,
  Boxes,
  Warehouse,
  ArrowLeftRight,
  Barcode,
  Factory,
  ClipboardList,
  Workflow,
  Sparkles,
  Tags,
  GitBranch,
  Clock,
  Megaphone,
  Bot,
  Activity,
  ShieldAlert,
  Filter,
  Users,
  PieChart,
  Wallet,
  TrendingUp,
  Award,
  BadgeDollarSign,
  Settings,
  Plug,
  Zap,
  UserCog,
  Shield,
  FileSearch,
};

interface WorkspaceModuleSidebarProps {
  appId: WorkspaceAppId;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onNavigate?: () => void;
  className?: string;
}

export function WorkspaceModuleSidebar({
  appId,
  collapsed,
  onToggleCollapse,
  onNavigate,
  className,
}: WorkspaceModuleSidebarProps) {
  const t = useTranslations("WorkspaceShell");
  const pathname = usePathname();
  const normalizedPath = stripLocalePrefix(pathname || "/");

  const permissions = usePermissionStore((s) => s.permissions);
  const role = usePermissionStore((s) => s.role);
  const conversations = useChatStore((s) => s.conversations);
  const overview = useAutomationOrchestrationStore((s) => s.overview);

  const appDef = getWorkspaceAppDefinition(appId);

  const totalUnread = useMemo(
    () =>
      conversations.reduce(
        (sum, conv) => sum + Math.max(0, Number(conv.unreadCount || 0)),
        0,
      ),
    [conversations],
  );

  const hasPermission = (required?: string[]): boolean => {
    if (!required || required.length === 0) return true;
    if (role === "SHOP_OWNER" || role === "SHOP_MANAGER") return true;
    return required.some((perm) => permissions.includes(perm));
  };

  const resolveBadgeValue = (
    badgeKey?: WorkspaceSidebarNavItem["badgeKey"],
  ): number => {
    if (!badgeKey) return 0;
    if (badgeKey === "UNREAD_INBOX") return totalUnread;
    if (badgeKey === "ACTIVE_RULES") return overview?.activeRules ?? 0;
    if (badgeKey === "ONLINE_AI") return overview?.onlineAiAgents ?? 0;
    return 0;
  };

  return (
    <aside
      aria-label={t(appDef.titleKey)}
      className={cn(
        "flex flex-col shrink-0 transition-all duration-200",
        "border-r border-white/25 dark:border-white/10",
        "bg-white/45 dark:bg-slate-900/45",
        collapsed ? "w-14" : "w-60",
        className,
      )}
    >
      <div className="flex items-center justify-between px-3 py-3 border-b border-white/25 dark:border-white/10">
        {!collapsed && (
          <div className="min-w-0 pr-2">
            <TruncatedText
              as="h2"
              className="text-sm font-bold text-slate-900 dark:text-white"
            >
              {t(appDef.titleKey)}
            </TruncatedText>
            <TruncatedText
              as="p"
              className="text-[11px] text-slate-500 dark:text-slate-400"
            >
              {t(appDef.descriptionKey)}
            </TruncatedText>
          </div>
        )}
        <GlassIconButton
          size="sm"
          variant="ghost"
          color="neutral"
          tooltip={collapsed ? t("expandSidebar") : t("collapseSidebar")}
          aria-label={collapsed ? t("expandSidebar") : t("collapseSidebar")}
          icon={
            collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )
          }
          onClick={onToggleCollapse}
        />
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-4">
        {appDef.sidebarGroups.map((group) => {
          const visibleItems = group.items.filter((item) =>
            hasPermission(item.requiredPermissions),
          );
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.id} className="space-y-1">
              {!collapsed && (
                <TruncatedText className="px-2.5 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {t(group.titleKey)}
                </TruncatedText>
              )}

              {visibleItems.map((item) => {
                const Icon = NAV_ICON_MAP[item.iconName];
                const isExact = normalizedPath === item.href;
                const isNested =
                  item.href !== "/" &&
                  item.href !== "/orders" &&
                  item.href !== "/products" &&
                  item.href !== "/settings" &&
                  item.href !== "/automation" &&
                  normalizedPath.startsWith(`${item.href}/`);
                const isActive = isExact || isNested;
                const badgeVal = resolveBadgeValue(item.badgeKey);

                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={onNavigate}
                    title={collapsed ? t(item.labelKey) : undefined}
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm font-medium transition-all duration-150",
                      collapsed && "justify-center px-0",
                      isActive
                        ? "bg-blue-600/12 text-blue-700 dark:bg-blue-500/20 dark:text-blue-200 font-semibold shadow-xs"
                        : "text-slate-700 dark:text-slate-300 hover:bg-white/65 dark:hover:bg-white/10",
                    )}
                  >
                    <Icon
                      className={cn(
                        "w-4 h-4 shrink-0",
                        isActive
                          ? "text-blue-600 dark:text-blue-300"
                          : "text-slate-500 dark:text-slate-400",
                      )}
                    />
                    {!collapsed && (
                      <>
                        <TruncatedText className="flex-1">
                          {t(item.labelKey)}
                        </TruncatedText>
                        {badgeVal > 0 && (
                          <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-blue-600/15 text-blue-700 dark:bg-blue-400/20 dark:text-blue-200 shrink-0">
                            {badgeVal > 99 ? "99+" : badgeVal}
                          </span>
                        )}
                      </>
                    )}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}

"use client";

import { useEffect, useMemo } from "react";
import { useTranslations } from "next-intl";
import {
  Activity,
  ArrowRight,
  Bot,
  Filter,
  MessageSquare,
  RefreshCw,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Users,
  Wallet,
  Workflow,
} from "lucide-react";
import {
  GlassBadge,
  GlassEmptyState,
  GlassSectionHeader,
  GlassSurfaceCard,
  PatternButton,
  TruncatedText,
} from "@/components/toolkit";
import config from "@/config";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { usePermissionStore } from "@/lib/stores/iam/use-permission-store";
import { useChatStore } from "@/lib/stores/chat/use-chat-store";
import { useAutomationOrchestrationStore } from "@/lib/stores/automation-orchestration/use-automation-orchestration-store";
import {
  WORKSPACE_APP_REGISTRY,
  type WorkspaceAppId,
} from "@/types/workspace-shell";
import type { AutomationDecisionStatusType } from "@/types/automation-orchestration";

const APP_CARD_ICONS: Record<WorkspaceAppId, typeof MessageSquare> = {
  INBOX_APP: MessageSquare,
  POS_OMS_APP: ShoppingBag,
  AUTOMATION_APP: Bot,
  CRM_APP: Users,
  FINANCE_APP: Wallet,
  ADMIN_APP: Settings,
};

function getDecisionBadgeVariant(
  status: AutomationDecisionStatusType,
): "success" | "warning" | "danger" | "secondary" {
  if (status === "EXECUTED") return "success";
  if (
    status === "BLOCKED_HUMAN_OVERRIDE" ||
    status === "BLOCKED_TAG_GATE" ||
    status === "SKIPPED_COOLDOWN"
  ) {
    return "warning";
  }
  if (
    status === "FAILED" ||
    status === "PARTIAL_FAILED" ||
    status === "ABORTED_LOOP_DETECTED"
  ) {
    return "danger";
  }
  return "secondary";
}

export default function DashboardPage() {
  const t = useTranslations("CommandCenter");
  const tShell = useTranslations("WorkspaceShell");

  const activeShopId = usePermissionStore((s) => s.activeShopId);
  const memberships = usePermissionStore((s) => s.memberships);
  const role = usePermissionStore((s) => s.role);
  const shiftStatus = usePermissionStore((s) => s.shiftStatus);
  const conversations = useChatStore((s) => s.conversations);

  const overview = useAutomationOrchestrationStore((s) => s.overview);
  const traces = useAutomationOrchestrationStore((s) => s.traces);
  const isLoadingOverview = useAutomationOrchestrationStore(
    (s) => s.isLoadingOverview,
  );
  const fetchOverview = useAutomationOrchestrationStore((s) => s.fetchOverview);
  const fetchTraces = useAutomationOrchestrationStore((s) => s.fetchTraces);

  useEffect(() => {
    if (!activeShopId) return;
    fetchOverview(activeShopId);
    fetchTraces(activeShopId, { page: 1, limit: 8 });
  }, [activeShopId, fetchOverview, fetchTraces]);

  const activeShop = useMemo(
    () => memberships.find((m) => m.shopId === activeShopId) ?? null,
    [activeShopId, memberships],
  );

  const totalUnreadMessages = useMemo(
    () =>
      conversations.reduce(
        (sum, conv) => sum + Math.max(0, Number(conv.unreadCount || 0)),
        0,
      ),
    [conversations],
  );

  const handleRefresh = () => {
    if (!activeShopId) return;
    fetchOverview(activeShopId);
    fetchTraces(activeShopId, { page: 1, limit: 8 });
  };

  if (!activeShopId) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-10">
        <GlassSurfaceCard className="p-8">
          <GlassEmptyState
            icon={<Store className="w-8 h-8 text-blue-600" />}
            title={t("noShop.title")}
            description={t("noShop.description")}
            action={
              <Link href={config.routes.private.onboarding}>
                <PatternButton
                  type="button"
                  size="sm"
                  variant="solid"
                  color="primary"
                  rounded="full"
                >
                  {t("noShop.cta")}
                </PatternButton>
              </Link>
            }
          />
        </GlassSurfaceCard>
      </div>
    );
  }

  const traces24h = overview?.tracesLast24h;
  const blockedCount =
    (traces24h?.blockedHumanOverride ?? 0) +
    (traces24h?.blockedTagGate ?? 0) +
    (traces24h?.abortedLoop ?? 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <TruncatedText
              as="h1"
              className="text-2xl font-bold text-slate-900 dark:text-white"
            >
              {t("title")}
            </TruncatedText>
            {activeShop && (
              <GlassBadge variant="info">{activeShop.shopName}</GlassBadge>
            )}
            {role && <GlassBadge variant="secondary">{role}</GlassBadge>}
            <GlassBadge
              variant={shiftStatus === "ONLINE" ? "success" : "warning"}
            >
              {t(`shiftStatus.${shiftStatus}`)}
            </GlassBadge>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {t("subtitle")}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <Link href={config.routes.private.chat}>
            <PatternButton
              type="button"
              size="sm"
              variant="solid"
              color="primary"
              rounded="full"
              icon={<MessageSquare className="w-3.5 h-3.5" />}
            >
              {t("quickActions.openInbox")}
            </PatternButton>
          </Link>
          <PatternButton
            type="button"
            size="sm"
            variant="glass"
            color="neutral"
            rounded="full"
            isLoading={isLoadingOverview}
            icon={
              <RefreshCw
                className={cn(
                  "w-3.5 h-3.5",
                  isLoadingOverview && "animate-spin",
                )}
              />
            }
            onClick={handleRefresh}
          >
            {t("quickActions.refresh")}
          </PatternButton>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <GlassSurfaceCard className="p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <TruncatedText className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {t("kpis.executed24h")}
            </TruncatedText>
            <Activity className="w-4 h-4 text-emerald-500 shrink-0" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">
            {traces24h?.executed ?? 0}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t("kpis.totalEvents24h", { count: traces24h?.total ?? 0 })}
          </p>
        </GlassSurfaceCard>

        <GlassSurfaceCard className="p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <TruncatedText className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {t("kpis.activeRules")}
            </TruncatedText>
            <Sparkles className="w-4 h-4 text-violet-500 shrink-0" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">
            {overview?.activeRules ?? 0}
            <span className="text-sm font-normal text-slate-400 ml-1">
              / {overview?.totalRules ?? 0}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t("kpis.savedFiltersCount", {
              count: overview?.totalSavedFilterViews ?? 0,
            })}
          </p>
        </GlassSurfaceCard>

        <GlassSurfaceCard className="p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <TruncatedText className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {t("kpis.onlineAiAgents")}
            </TruncatedText>
            <Bot className="w-4 h-4 text-sky-500 shrink-0" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">
            {overview?.onlineAiAgents ?? 0}
            <span className="text-sm font-normal text-slate-400 ml-1">
              / {overview?.totalAiAgents ?? 0}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t("kpis.unreadInboxCount", { count: totalUnreadMessages })}
          </p>
        </GlassSurfaceCard>

        <GlassSurfaceCard className="p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <TruncatedText className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {t("kpis.governanceProtected")}
            </TruncatedText>
            <ShieldCheck className="w-4 h-4 text-amber-500 shrink-0" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white">
            {blockedCount}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t("kpis.cooldownMinutes", {
              minutes:
                overview?.governanceConfig?.humanOverrideCooldownMinutes ?? 30,
            })}
          </p>
        </GlassSurfaceCard>
      </div>

      <section className="space-y-3">
        <GlassSectionHeader
          title={t("launchpad.title")}
          subtitle={t("launchpad.subtitle")}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {WORKSPACE_APP_REGISTRY.map((app) => {
            const Icon = APP_CARD_ICONS[app.id];
            const firstItems = app.sidebarGroups
              .flatMap((g) => g.items)
              .slice(0, 3);

            return (
              <GlassSurfaceCard
                key={app.id}
                className="p-5 flex flex-col justify-between gap-4 hover:shadow-lg transition-shadow"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={cn(
                        "w-11 h-11 rounded-2xl bg-gradient-to-br text-white flex items-center justify-center shadow-sm shrink-0",
                        app.accentClass,
                      )}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-slate-900/5 dark:bg-white/10 text-slate-500 dark:text-slate-400">
                      Alt+{app.shortcutIndex}
                    </span>
                  </div>

                  <div>
                    <TruncatedText
                      as="h3"
                      className="text-base font-bold text-slate-900 dark:text-white"
                    >
                      {tShell(app.titleKey)}
                    </TruncatedText>
                    <TruncatedText
                      as="p"
                      lines={2}
                      className="text-xs text-slate-600 dark:text-slate-300 mt-1"
                    >
                      {tShell(app.descriptionKey)}
                    </TruncatedText>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {firstItems.map((sub) => (
                      <Link
                        key={sub.id}
                        href={sub.href}
                        className="text-xs px-2.5 py-1 rounded-lg bg-white/70 dark:bg-white/5 hover:bg-blue-50 dark:hover:bg-blue-500/20 text-slate-700 dark:text-slate-200 border border-slate-200/70 dark:border-white/10 transition-colors"
                      >
                        {tShell(sub.labelKey)}
                      </Link>
                    ))}
                  </div>
                </div>

                <Link
                  href={app.defaultHref}
                  className="inline-flex items-center justify-between text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline pt-2 border-t border-slate-200/60 dark:border-white/10"
                >
                  <span>{t("launchpad.openWorkspace")}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
              </GlassSurfaceCard>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <GlassSurfaceCard className="p-5 space-y-3">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Workflow className="w-4 h-4 text-violet-500 shrink-0" />
            <TruncatedText>{t("shortcuts.title")}</TruncatedText>
          </h3>
          <div className="space-y-2">
            <Link
              href={config.routes.private.automationRules}
              className="flex items-center justify-between p-3 rounded-xl bg-white/60 dark:bg-white/5 hover:bg-white dark:hover:bg-white/10 transition-colors"
            >
              <TruncatedText className="text-sm font-medium text-slate-800 dark:text-slate-100">
                {t("shortcuts.manageRules")}
              </TruncatedText>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
            </Link>
            <Link
              href={config.routes.private.automationFilters}
              className="flex items-center justify-between p-3 rounded-xl bg-white/60 dark:bg-white/5 hover:bg-white dark:hover:bg-white/10 transition-colors"
            >
              <span className="text-sm font-medium text-slate-800 dark:text-slate-100 flex items-center gap-2 min-w-0">
                <Filter className="w-4 h-4 text-sky-500 shrink-0" />
                <TruncatedText>{t("shortcuts.contentFilters")}</TruncatedText>
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
            </Link>
            <Link
              href={config.routes.private.automationGovernance}
              className="flex items-center justify-between p-3 rounded-xl bg-white/60 dark:bg-white/5 hover:bg-white dark:hover:bg-white/10 transition-colors"
            >
              <TruncatedText className="text-sm font-medium text-slate-800 dark:text-slate-100">
                {t("shortcuts.orderStatusMatrix")}
              </TruncatedText>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
            </Link>
            <Link
              href={config.routes.private.aiAgents}
              className="flex items-center justify-between p-3 rounded-xl bg-white/60 dark:bg-white/5 hover:bg-white dark:hover:bg-white/10 transition-colors"
            >
              <TruncatedText className="text-sm font-medium text-slate-800 dark:text-slate-100">
                {t("shortcuts.aiAgentStudio")}
              </TruncatedText>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
            </Link>
          </div>
        </GlassSurfaceCard>

        <GlassSurfaceCard className="p-5 lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 min-w-0">
              <Activity className="w-4 h-4 text-emerald-500 shrink-0" />
              <TruncatedText>{t("recentTraces.title")}</TruncatedText>
            </h3>
            <Link
              href={config.routes.private.automationTraces}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline shrink-0"
            >
              {t("recentTraces.viewAll")}
            </Link>
          </div>

          {traces.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {t("recentTraces.empty")}
            </div>
          ) : (
            <div className="divide-y divide-slate-200/60 dark:divide-white/10">
              {traces.map((trace) => (
                <div
                  key={trace.id}
                  className="py-2.5 flex items-center justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <TruncatedText className="font-semibold text-slate-900 dark:text-white">
                      {trace.sourceName}
                    </TruncatedText>
                    <TruncatedText className="text-xs text-slate-500 dark:text-slate-400">
                      {trace.triggerTopic} • {trace.correlationId} •{" "}
                      {trace.durationMs}ms
                    </TruncatedText>
                  </div>
                  <GlassBadge
                    variant={getDecisionBadgeVariant(trace.decisionStatus)}
                  >
                    {trace.decisionStatus}
                  </GlassBadge>
                </div>
              ))}
            </div>
          )}
        </GlassSurfaceCard>
      </div>
    </div>
  );
}

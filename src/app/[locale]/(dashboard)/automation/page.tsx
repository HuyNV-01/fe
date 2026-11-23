"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import {
  Activity,
  ArrowRight,
  Bot,
  Filter,
  GitBranch,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Tags,
  Workflow,
} from "lucide-react";
import {
  GlassBadge,
  GlassSectionHeader,
  GlassSurfaceCard,
  PatternButton,
  TruncatedText,
} from "@/components/toolkit";
import config from "@/config";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { usePermissionStore } from "@/lib/stores/iam/use-permission-store";
import { useAutomationOrchestrationStore } from "@/lib/stores/automation-orchestration/use-automation-orchestration-store";
import type { AutomationDecisionStatusType } from "@/types/automation-orchestration";

function decisionVariant(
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

export default function AutomationOverviewPage() {
  const t = useTranslations("AutomationOrchestration");
  const activeShopId = usePermissionStore((s) => s.activeShopId);
  const overview = useAutomationOrchestrationStore((s) => s.overview);
  const traces = useAutomationOrchestrationStore((s) => s.traces);
  const isLoadingOverview = useAutomationOrchestrationStore(
    (s) => s.isLoadingOverview,
  );
  const isSubmitting = useAutomationOrchestrationStore((s) => s.isSubmitting);
  const fetchOverview = useAutomationOrchestrationStore((s) => s.fetchOverview);
  const fetchTraces = useAutomationOrchestrationStore((s) => s.fetchTraces);
  const replayTrace = useAutomationOrchestrationStore((s) => s.replayTrace);

  useEffect(() => {
    if (!activeShopId) return;
    fetchOverview(activeShopId);
    fetchTraces(activeShopId, { page: 1, limit: 10 });
  }, [activeShopId, fetchOverview, fetchTraces]);

  const handleRefresh = () => {
    if (!activeShopId) return;
    fetchOverview(activeShopId);
    fetchTraces(activeShopId, { page: 1, limit: 10 });
  };

  const traces24h = overview?.tracesLast24h;
  const blockedTotal =
    (traces24h?.blockedHumanOverride ?? 0) +
    (traces24h?.blockedTagGate ?? 0) +
    (traces24h?.abortedLoop ?? 0);

  const modules = [
    {
      title: t("overview.modules.rules.title"),
      description: t("overview.modules.rules.description"),
      href: config.routes.private.automationRules,
      icon: Sparkles,
      badge: t("overview.modules.rules.badge", {
        count: overview?.activeRules ?? 0,
      }),
      color: "text-violet-600",
    },
    {
      title: t("overview.modules.governance.title"),
      description: t("overview.modules.governance.description"),
      href: config.routes.private.automationGovernance,
      icon: ShieldAlert,
      badge: t("overview.modules.governance.badge", {
        minutes: overview?.governanceConfig?.humanOverrideCooldownMinutes ?? 30,
      }),
      color: "text-amber-600",
    },
    {
      title: t("overview.modules.filters.title"),
      description: t("overview.modules.filters.description"),
      href: config.routes.private.automationFilters,
      icon: Filter,
      badge: t("overview.modules.filters.badge", {
        count: overview?.totalSavedFilterViews ?? 0,
      }),
      color: "text-sky-600",
    },
    {
      title: t("overview.modules.traces.title"),
      description: t("overview.modules.traces.description"),
      href: config.routes.private.automationTraces,
      icon: Activity,
      badge: t("overview.modules.traces.badge", {
        count: traces24h?.total ?? 0,
      }),
      color: "text-emerald-600",
    },
    {
      title: t("overview.modules.botFlows.title"),
      description: t("overview.modules.botFlows.description"),
      href: config.routes.private.botFlows,
      icon: GitBranch,
      badge: t("overview.modules.botFlows.badge"),
      color: "text-indigo-600",
    },
    {
      title: t("overview.modules.aiAgents.title"),
      description: t("overview.modules.aiAgents.description"),
      href: config.routes.private.aiAgents,
      icon: Bot,
      badge: t("overview.modules.aiAgents.badge", {
        count: overview?.onlineAiAgents ?? 0,
      }),
      color: "text-cyan-600",
    },
    {
      title: t("overview.modules.tags.title"),
      description: t("overview.modules.tags.description"),
      href: config.routes.private.settingsTags,
      icon: Tags,
      badge: t("overview.modules.tags.badge"),
      color: "text-rose-600",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      <GlassSectionHeader
        icon={<Workflow className="h-5 w-5" />}
        title={t("overview.title")}
        subtitle={t("overview.subtitle")}
        actions={
          <div className="flex items-center gap-2">
            <Link href={config.routes.private.automationRules}>
              <PatternButton
                type="button"
                size="sm"
                variant="solid"
                color="primary"
                rounded="full"
                icon={<Sparkles className="w-3.5 h-3.5" />}
              >
                {t("overview.createRuleBtn")}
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
              {t("overview.refreshBtn")}
            </PatternButton>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassSurfaceCard className="p-4 space-y-1">
          <TruncatedText className="text-xs font-semibold text-slate-500">
            {t("overview.kpis.executedTitle")}
          </TruncatedText>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {traces24h?.executed ?? 0}
          </div>
          <TruncatedText className="text-xs text-slate-500">
            {t("overview.kpis.failedSummary", {
              count: traces24h?.failed ?? 0,
            })}
          </TruncatedText>
        </GlassSurfaceCard>

        <GlassSurfaceCard className="p-4 space-y-1">
          <TruncatedText className="text-xs font-semibold text-slate-500">
            {t("overview.kpis.protectedTitle")}
          </TruncatedText>
          <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
            {blockedTotal}
          </div>
          <TruncatedText className="text-xs text-slate-500">
            {t("overview.kpis.protectedSummary", {
              humanCount: traces24h?.blockedHumanOverride ?? 0,
              tagGateCount: traces24h?.blockedTagGate ?? 0,
            })}
          </TruncatedText>
        </GlassSurfaceCard>

        <GlassSurfaceCard className="p-4 space-y-1">
          <TruncatedText className="text-xs font-semibold text-slate-500">
            {t("overview.kpis.activeRulesTitle")}
          </TruncatedText>
          <div className="text-2xl font-bold text-violet-600 dark:text-violet-400">
            {overview?.activeRules ?? 0} / {overview?.totalRules ?? 0}
          </div>
          <TruncatedText className="text-xs text-slate-500">
            {t("overview.kpis.savedFiltersSummary", {
              count: overview?.totalSavedFilterViews ?? 0,
            })}
          </TruncatedText>
        </GlassSurfaceCard>

        <GlassSurfaceCard className="p-4 space-y-1">
          <TruncatedText className="text-xs font-semibold text-slate-500">
            {t("overview.kpis.onlineAiTitle")}
          </TruncatedText>
          <div className="text-2xl font-bold text-sky-600 dark:text-sky-400">
            {overview?.onlineAiAgents ?? 0} / {overview?.totalAiAgents ?? 0}
          </div>
          <TruncatedText className="text-xs text-slate-500">
            {t("overview.kpis.recursionDepthSummary", {
              depth:
                overview?.governanceConfig?.maxAutomationRecursionDepth ?? 3,
            })}
          </TruncatedText>
        </GlassSurfaceCard>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {modules.map((mod) => {
          const Icon = mod.icon;
          return (
            <GlassSurfaceCard
              key={mod.href}
              className="p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="p-2.5 rounded-xl bg-slate-100/80 dark:bg-white/10">
                    <Icon className={cn("h-5 w-5", mod.color)} />
                  </div>
                  <GlassBadge variant="info">{mod.badge}</GlassBadge>
                </div>
                <TruncatedText
                  as="h3"
                  className="text-sm font-bold text-slate-900 dark:text-white"
                >
                  {mod.title}
                </TruncatedText>
                <TruncatedText
                  as="p"
                  lines={3}
                  className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed"
                >
                  {mod.description}
                </TruncatedText>
              </div>
              <Link
                href={mod.href}
                className="inline-flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-blue-400 pt-2 border-t border-slate-200/60 dark:border-white/10 hover:underline"
              >
                <TruncatedText>{t("overview.openModuleLink")}</TruncatedText>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </Link>
            </GlassSurfaceCard>
          );
        })}
      </div>

      <GlassSurfaceCard className="p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 min-w-0">
            <Activity className="h-4 w-4 text-emerald-500 shrink-0" />
            <TruncatedText>{t("overview.recentTracesTitle")}</TruncatedText>
          </h3>
          <Link
            href={config.routes.private.automationTraces}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline shrink-0"
          >
            {t("overview.viewAllTracesLink")}
          </Link>
        </div>

        {traces.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center">
            {t("overview.emptyTraces")}
          </p>
        ) : (
          <div className="divide-y divide-slate-200/60 dark:divide-white/10">
            {traces.map((trace) => (
              <div
                key={trace.id}
                className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <TruncatedText className="font-semibold text-slate-900 dark:text-white">
                    {trace.sourceName}
                  </TruncatedText>
                  <TruncatedText className="text-slate-500">
                    {trace.triggerTopic} • {trace.correlationId} •{" "}
                    {trace.durationMs}ms
                  </TruncatedText>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <GlassBadge variant={decisionVariant(trace.decisionStatus)}>
                    {trace.decisionStatus}
                  </GlassBadge>
                  {trace.sourceType === "RULE" && activeShopId && (
                    <PatternButton
                      type="button"
                      size="sm"
                      variant="glass"
                      color="info"
                      rounded="full"
                      className="h-7 px-2.5 text-xs"
                      disabled={isSubmitting}
                      icon={<RotateCcw className="w-3 h-3" />}
                      onClick={() => replayTrace(activeShopId, trace.id)}
                    >
                      {t("overview.replayBtn")}
                    </PatternButton>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </GlassSurfaceCard>
    </div>
  );
}

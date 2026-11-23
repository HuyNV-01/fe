/** biome-ignore-all lint/correctness/useExhaustiveDependencies: <explanation> */
"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  Activity,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  RotateCcw,
  Search,
} from "lucide-react";
import {
  ContentSelect,
  GlassBadge,
  GlassEmptyState,
  GlassIconButton,
  GlassSectionHeader,
  GlassSurfaceCard,
  ItemSelect,
  PatternButton,
  TriggerSelect,
  TruncatedText,
} from "@/components/toolkit";
import { Input } from "@/components/ui/input";
import { Select, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { usePermissionStore } from "@/lib/stores/iam/use-permission-store";
import { useAutomationOrchestrationStore } from "@/lib/stores/automation-orchestration/use-automation-orchestration-store";
import type {
  AutomationDecisionStatusType,
  AutomationTraceSourceType,
} from "@/types/automation-orchestration";

const ALL_FILTER_SENTINEL = "__ALL__";

const SOURCE_TYPE_OPTIONS: AutomationTraceSourceType[] = [
  "RULE",
  "TAG_WORKFLOW",
  "BOT_DAG",
  "BOT_SEQUENCE",
  "AI_AGENT",
  "CONTENT_FILTER",
];

const DECISION_STATUS_OPTIONS: AutomationDecisionStatusType[] = [
  "EXECUTED",
  "PARTIAL_FAILED",
  "SKIPPED_COOLDOWN",
  "BLOCKED_HUMAN_OVERRIDE",
  "BLOCKED_TAG_GATE",
  "ABORTED_LOOP_DETECTED",
  "FAILED",
];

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

export default function AutomationTracesPage() {
  const t = useTranslations("AutomationOrchestration");
  const activeShopId = usePermissionStore((s) => s.activeShopId);
  const traces = useAutomationOrchestrationStore((s) => s.traces);
  const tracesTotal = useAutomationOrchestrationStore((s) => s.tracesTotal);
  const isLoadingTraces = useAutomationOrchestrationStore(
    (s) => s.isLoadingTraces,
  );
  const isSubmitting = useAutomationOrchestrationStore((s) => s.isSubmitting);
  const fetchTraces = useAutomationOrchestrationStore((s) => s.fetchTraces);
  const replayTrace = useAutomationOrchestrationStore((s) => s.replayTrace);

  const [sourceType, setSourceType] = useState<string>("");
  const [decisionStatus, setDecisionStatus] = useState<string>("");
  const [correlationId, setCorrelationId] = useState("");
  const [conversationId, setConversationId] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const loadTraces = () => {
    if (!activeShopId) return;
    fetchTraces(activeShopId, {
      sourceType: (sourceType || undefined) as
        | AutomationTraceSourceType
        | undefined,
      decisionStatus: (decisionStatus || undefined) as
        | AutomationDecisionStatusType
        | undefined,
      correlationId: correlationId.trim() || undefined,
      conversationId: conversationId.trim() || undefined,
      page: 1,
      limit: 50,
    });
  };

  useEffect(() => {
    loadTraces();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeShopId, sourceType, decisionStatus]);

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-5">
      <GlassSectionHeader
        icon={<Activity className="h-5 w-5" />}
        title={t("traces.title")}
        subtitle={t("traces.subtitle", { count: tracesTotal })}
        actions={
          <PatternButton
            type="button"
            size="sm"
            variant="glass"
            color="neutral"
            rounded="full"
            isLoading={isLoadingTraces}
            icon={
              <RefreshCw
                className={cn("w-3.5 h-3.5", isLoadingTraces && "animate-spin")}
              />
            }
            onClick={loadTraces}
          >
            {t("traces.reloadBtn")}
          </PatternButton>
        }
      />

      <GlassSurfaceCard className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-center">
          {/* Radix Select forbids empty-string item values; map ALL_FILTER_SENTINEL back to "" */}
          <Select
            value={sourceType || ALL_FILTER_SENTINEL}
            onValueChange={(v) =>
              setSourceType(v === ALL_FILTER_SENTINEL ? "" : v)
            }
          >
            <TriggerSelect fluid enableGlassAnchor className="h-9 text-xs">
              <SelectValue />
            </TriggerSelect>
            <ContentSelect>
              <ItemSelect value={ALL_FILTER_SENTINEL}>
                {t("traces.allSourceTypes")}
              </ItemSelect>
              {SOURCE_TYPE_OPTIONS.map((opt) => (
                <ItemSelect key={opt} value={opt}>
                  {t(`traces.sourceTypes.${opt}`)}
                </ItemSelect>
              ))}
            </ContentSelect>
          </Select>

          <Select
            value={decisionStatus || ALL_FILTER_SENTINEL}
            onValueChange={(v) =>
              setDecisionStatus(v === ALL_FILTER_SENTINEL ? "" : v)
            }
          >
            <TriggerSelect fluid enableGlassAnchor className="h-9 text-xs">
              <SelectValue />
            </TriggerSelect>
            <ContentSelect>
              <ItemSelect value={ALL_FILTER_SENTINEL}>
                {t("traces.allDecisionStatuses")}
              </ItemSelect>
              {DECISION_STATUS_OPTIONS.map((opt) => (
                <ItemSelect key={opt} value={opt}>
                  {t(`traces.decisionStatuses.${opt}`)}
                </ItemSelect>
              ))}
            </ContentSelect>
          </Select>

          <Input
            className="h-9 text-xs"
            value={correlationId}
            onChange={(e) => setCorrelationId(e.target.value)}
            placeholder={t("traces.correlationPlaceholder")}
          />

          <Input
            className="h-9 text-xs"
            value={conversationId}
            onChange={(e) => setConversationId(e.target.value)}
            placeholder={t("traces.conversationPlaceholder")}
          />

          <PatternButton
            type="button"
            size="sm"
            variant="solid"
            color="info"
            rounded="full"
            fullWidth
            className="h-9"
            isLoading={isLoadingTraces}
            icon={<Search className="w-3.5 h-3.5" />}
            onClick={loadTraces}
          >
            {t("traces.searchBtn")}
          </PatternButton>
        </div>
      </GlassSurfaceCard>

      {traces.length === 0 ? (
        <GlassSurfaceCard className="p-8">
          <GlassEmptyState
            icon={<Activity className="h-8 w-8 text-emerald-500" />}
            title={t("traces.emptyTitle")}
            description={t("traces.emptyDescription")}
          />
        </GlassSurfaceCard>
      ) : (
        <div className="space-y-2.5">
          {traces.map((trace) => {
            const isExpanded = expandedId === trace.id;
            return (
              <GlassSurfaceCard key={trace.id} className="p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <TruncatedText className="font-bold text-sm text-slate-900 dark:text-white">
                        {trace.sourceName}
                      </TruncatedText>
                      <GlassBadge variant="info">{trace.sourceType}</GlassBadge>
                      <GlassBadge
                        variant={decisionVariant(trace.decisionStatus)}
                      >
                        {trace.decisionStatus}
                      </GlassBadge>
                      <span className="text-[11px] font-mono text-slate-500">
                        {t("traces.metricsSummary", {
                          durationMs: trace.durationMs,
                          depth: trace.recursionDepth,
                        })}
                      </span>
                    </div>
                    <TruncatedText className="text-xs text-slate-500">
                      {t("traces.topicLabel")}:{" "}
                      <strong>{trace.triggerTopic}</strong> •{" "}
                      {t("traces.corrLabel")}:{" "}
                      <span className="font-mono">{trace.correlationId}</span>
                      {trace.conversationId &&
                        ` • ${t("traces.convLabel")}: ${trace.conversationId}`}
                      {trace.orderId &&
                        ` • ${t("traces.orderLabel")}: ${trace.orderId}`}
                    </TruncatedText>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {trace.sourceType === "RULE" && activeShopId && (
                      <PatternButton
                        type="button"
                        size="sm"
                        variant="glass"
                        color="info"
                        rounded="full"
                        isLoading={isSubmitting}
                        icon={<RotateCcw className="w-3.5 h-3.5" />}
                        onClick={async () => {
                          const ok = await replayTrace(activeShopId, trace.id);
                          if (ok) loadTraces();
                        }}
                      >
                        {t("traces.replayBtn")}
                      </PatternButton>
                    )}
                    <GlassIconButton
                      size="sm"
                      variant="ghost"
                      color="neutral"
                      tooltip={
                        isExpanded
                          ? t("traces.collapseTooltip")
                          : t("traces.expandTooltip")
                      }
                      icon={
                        isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )
                      }
                      onClick={() =>
                        setExpandedId(isExpanded ? null : trace.id)
                      }
                    />
                  </div>
                </div>

                {trace.errorMessage && (
                  <div className="text-xs px-3 py-2 rounded-lg bg-amber-500/10 text-amber-800 dark:text-amber-200 border border-amber-500/20">
                    {t("traces.errorPrefix")}: {trace.errorMessage}
                  </div>
                )}

                {isExpanded && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-2 border-t border-slate-200/60 dark:border-white/10">
                    <div className="space-y-1.5">
                      <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                        {t("traces.actionResultsHeading", {
                          count: trace.actionResultsJson?.length ?? 0,
                        })}
                      </div>
                      <div className="space-y-1">
                        {(trace.actionResultsJson || []).length === 0 ? (
                          <div className="text-xs text-slate-400">
                            {t("traces.emptyActionResults")}
                          </div>
                        ) : (
                          (trace.actionResultsJson || []).map((act) => (
                            <div
                              key={act.actionId}
                              className="p-2 rounded-lg bg-slate-100/70 dark:bg-white/5 text-xs flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <div className="font-semibold">
                                  {act.actionType}
                                </div>
                                {act.detail && (
                                  <TruncatedText className="text-slate-500">
                                    {act.detail}
                                  </TruncatedText>
                                )}
                              </div>
                              <GlassBadge
                                variant={
                                  act.status === "EXECUTED"
                                    ? "success"
                                    : act.status === "FAILED"
                                      ? "danger"
                                      : "warning"
                                }
                              >
                                {act.status}
                              </GlassBadge>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                        {t("traces.inputSnapshotHeading")}
                      </div>
                      <pre className="p-2.5 rounded-lg bg-slate-950/90 text-emerald-300 text-[11px] overflow-x-auto max-h-48">
                        {JSON.stringify(trace.inputSnapshotJson || {}, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}
              </GlassSurfaceCard>
            );
          })}
        </div>
      )}
    </div>
  );
}

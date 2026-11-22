/** biome-ignore-all lint/correctness/useExhaustiveDependencies: <explanation> */
"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  RotateCcw,
  Search,
} from "lucide-react";
import {
  GlassBadge,
  GlassEmptyState,
  GlassSectionHeader,
  GlassSurfaceCard,
} from "@/components/toolkit";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { usePermissionStore } from "@/lib/stores/iam/use-permission-store";
import { useAutomationOrchestrationStore } from "@/lib/stores/automation-orchestration/use-automation-orchestration-store";
import type {
  AutomationDecisionStatusType,
  AutomationTraceSourceType,
} from "@/types/automation-orchestration";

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
        title="Nhật Ký Truy Vết Nhân Quả Tự Động Hóa (Execution Traces)"
        subtitle={`Tổng ${tracesTotal} bản ghi phân vùng tháng — Dữ liệu đầu vào đã được khử SĐT plaintext và giá vốn (FLS)`}
        actions={
          <button
            type="button"
            onClick={loadTraces}
            disabled={isLoadingTraces}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/70 dark:bg-white/10 border border-slate-200/70 dark:border-white/15"
          >
            <RefreshCw
              className={cn("h-3.5 w-3.5", isLoadingTraces && "animate-spin")}
            />
            Tải lại
          </button>
        }
      />

      {/* Bộ lọc đa tiêu chí */}
      <GlassSurfaceCard className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <select
            value={sourceType}
            onChange={(e) => setSourceType(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 dark:border-white/15 bg-white/80 dark:bg-slate-900/70 px-2.5 text-xs"
          >
            <option value="">Tất cả nguồn thực thi</option>
            <option value="RULE">Automation Rule</option>
            <option value="TAG_WORKFLOW">Tag Workflow</option>
            <option value="BOT_DAG">Botcake DAG</option>
            <option value="BOT_SEQUENCE">Bot Sequence 24h</option>
            <option value="AI_AGENT">Local AI Agent</option>
            <option value="CONTENT_FILTER">Content Filter</option>
          </select>

          <select
            value={decisionStatus}
            onChange={(e) => setDecisionStatus(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 dark:border-white/15 bg-white/80 dark:bg-slate-900/70 px-2.5 text-xs"
          >
            <option value="">Tất cả trạng thái quyết định</option>
            <option value="EXECUTED">EXECUTED (Thành công)</option>
            <option value="PARTIAL_FAILED">
              PARTIAL_FAILED (Lỗi một phần)
            </option>
            <option value="SKIPPED_COOLDOWN">SKIPPED_COOLDOWN</option>
            <option value="BLOCKED_HUMAN_OVERRIDE">
              BLOCKED_HUMAN_OVERRIDE
            </option>
            <option value="BLOCKED_TAG_GATE">BLOCKED_TAG_GATE</option>
            <option value="ABORTED_LOOP_DETECTED">ABORTED_LOOP_DETECTED</option>
            <option value="FAILED">FAILED (Lỗi)</option>
          </select>

          <Input
            className="h-9 text-xs"
            value={correlationId}
            onChange={(e) => setCorrelationId(e.target.value)}
            placeholder="Lọc theo Correlation ID..."
          />

          <Input
            className="h-9 text-xs"
            value={conversationId}
            onChange={(e) => setConversationId(e.target.value)}
            placeholder="Lọc theo Conversation ID..."
          />

          <button
            type="button"
            onClick={loadTraces}
            className="inline-flex items-center justify-center gap-1.5 h-9 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
          >
            <Search className="h-3.5 w-3.5" />
            Tra cứu
          </button>
        </div>
      </GlassSurfaceCard>

      {traces.length === 0 ? (
        <GlassSurfaceCard className="p-8">
          <GlassEmptyState
            icon={<Activity className="h-8 w-8 text-emerald-500" />}
            title="Không tìm thấy bản ghi truy vết phù hợp"
            description="Thử nới lỏng bộ lọc trạng thái hoặc kích hoạt một luật tự động hóa để quan sát luồng nhân quả."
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
                      <span className="font-bold text-sm text-slate-900 dark:text-white">
                        {trace.sourceName}
                      </span>
                      <GlassBadge variant="info">{trace.sourceType}</GlassBadge>
                      <GlassBadge
                        variant={decisionVariant(trace.decisionStatus)}
                      >
                        {trace.decisionStatus}
                      </GlassBadge>
                      <span className="text-[11px] font-mono text-slate-500">
                        {trace.durationMs}ms • Depth {trace.recursionDepth}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      Topic: <strong>{trace.triggerTopic}</strong> • Corr:{" "}
                      <span className="font-mono">{trace.correlationId}</span>
                      {trace.conversationId &&
                        ` • Conv: ${trace.conversationId}`}
                      {trace.orderId && ` • Order: ${trace.orderId}`}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {trace.sourceType === "RULE" && activeShopId && (
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={async () => {
                          const ok = await replayTrace(activeShopId, trace.id);
                          if (ok) loadTraces();
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-blue-500/15 text-blue-700 dark:text-blue-300 hover:bg-blue-500/25"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Replay
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : trace.id)
                      }
                      className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
                    >
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {trace.errorMessage && (
                  <div className="text-xs px-3 py-2 rounded-lg bg-amber-500/10 text-amber-800 dark:text-amber-200 border border-amber-500/20">
                    Lý do phân xử / Lỗi: {trace.errorMessage}
                  </div>
                )}

                {isExpanded && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-2 border-t border-slate-200/60 dark:border-white/10">
                    <div className="space-y-1.5">
                      <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                        Kết quả từng hành động (
                        {trace.actionResultsJson?.length ?? 0})
                      </div>
                      <div className="space-y-1">
                        {(trace.actionResultsJson || []).length === 0 ? (
                          <div className="text-xs text-slate-400">
                            Không có hành động nào được chạy.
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
                                  <div className="text-slate-500 truncate">
                                    {act.detail}
                                  </div>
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
                        Snapshot đầu vào (Đã khử PII & giá vốn)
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

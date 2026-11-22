"use client";

import { useEffect } from "react";
import {
  Activity,
  ArrowRight,
  Bot,
  Filter,
  GitBranch,
  RefreshCw,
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
  const activeShopId = usePermissionStore((s) => s.activeShopId);
  const overview = useAutomationOrchestrationStore((s) => s.overview);
  const traces = useAutomationOrchestrationStore((s) => s.traces);
  const isLoadingOverview = useAutomationOrchestrationStore(
    (s) => s.isLoadingOverview,
  );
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
      title: "Luật Điều Phối Đa Chiều (Rule Engine)",
      description:
        "Kết nối sự kiện Tin nhắn, Gắn/Gỡ Thẻ, Đơn POS, VietQR và 3PL sang chuỗi hành động tự động có Dry-Run.",
      href: config.routes.private.automationRules,
      icon: Sparkles,
      badge: `${overview?.activeRules ?? 0} luật bật`,
      color: "text-violet-600",
    },
    {
      title: "Phân Xử 3 Tầng & Ma Trận 14 Trạng Thái Đơn",
      description:
        "Cấu hình Human-Override Cooldown, Tag-Gate chặn Bot/AI và đồng bộ 2 chiều Trạng thái đơn POS ↔ Thẻ.",
      href: config.routes.private.automationGovernance,
      icon: ShieldAlert,
      badge: `${overview?.governanceConfig?.humanOverrideCooldownMinutes ?? 30} phút`,
      color: "text-amber-600",
    },
    {
      title: "Bộ Lọc Nội Dung Tùy Biến (F15.9)",
      description:
        "Người bán tự tạo bộ lọc từ khóa tiếng Việt không dấu, Regex an toàn, cảm xúc và chuyển 1 chạm sang Luật tự động.",
      href: config.routes.private.automationFilters,
      icon: Filter,
      badge: `${overview?.totalSavedFilterViews ?? 0} bộ lọc`,
      color: "text-sky-600",
    },
    {
      title: "Nhật Ký Truy Vết Nhân Quả (Execution Traces)",
      description:
        "Theo dõi từng lượt chạy tự động hóa theo Correlation ID, kiểm tra dữ liệu đã khử PII và chạy lại (Replay).",
      href: config.routes.private.automationTraces,
      icon: Activity,
      badge: `${traces24h?.total ?? 0} lượt / 24h`,
      color: "text-emerald-600",
    },
    {
      title: "Kịch Bản Botcake Visual DAG & Chuỗi 24h",
      description:
        "Thiết kế luồng hội thoại kéo thả, tự động hủy chuỗi khi chốt đơn hoặc gắn thẻ mục tiêu, fallback Zalo ZNS.",
      href: config.routes.private.botFlows,
      icon: GitBranch,
      badge: "Botcake",
      color: "text-indigo-600",
    },
    {
      title: "Local AI Agent Studio (5 Tab)",
      description:
        "Quản trị kết nối LLM nội bộ, kho tri thức RAG, chính sách định tuyến, 8 công cụ Sandbox và telemetry.",
      href: config.routes.private.aiAgents,
      icon: Bot,
      badge: `${overview?.onlineAiAgents ?? 0} trực tuyến`,
      color: "text-cyan-600",
    },
    {
      title: "Quản Trị Thẻ & Tag Workflow (+7 Hành Động)",
      description:
        "Gắn hoặc gỡ thẻ tự động kích hoạt Bot Flow, chuyển chế độ AI Agent, đồng bộ thẻ đơn POS và gửi Zalo ZNS.",
      href: config.routes.private.settingsTags,
      icon: Tags,
      badge: "17 hành động",
      color: "text-rose-600",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      <GlassSectionHeader
        icon={<Workflow className="h-5 w-5" />}
        title="Trung Tâm Điều Phối Tự Động Hóa (Automation Command Center)"
        subtitle="Hợp nhất Tag Workflow, Rule Engine, Botcake DAG, Local AI Agent và POS/OMS trên một trục sự kiện thống nhất"
        actions={
          <div className="flex items-center gap-2">
            <Link href={config.routes.private.automationRules}>
              <PatternButton size="sm" rounded="full">
                <Sparkles className="h-4 w-4 mr-1" />
                Tạo luật mới
              </PatternButton>
            </Link>
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isLoadingOverview}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/70 dark:bg-white/10 border border-slate-200/70 dark:border-white/15"
            >
              <RefreshCw
                className={cn(
                  "h-3.5 w-3.5",
                  isLoadingOverview && "animate-spin",
                )}
              />
              Làm mới
            </button>
          </div>
        }
      />

      {/* 4 KPI tổng quan */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GlassSurfaceCard className="p-4 space-y-1">
          <div className="text-xs font-semibold text-slate-500">
            Thực thi thành công (24h)
          </div>
          <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {traces24h?.executed ?? 0}
          </div>
          <div className="text-xs text-slate-500">
            Lỗi / Lỗi một phần: {traces24h?.failed ?? 0}
          </div>
        </GlassSurfaceCard>

        <GlassSurfaceCard className="p-4 space-y-1">
          <div className="text-xs font-semibold text-slate-500">
            Trọng tài đã bảo vệ (24h)
          </div>
          <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
            {blockedTotal}
          </div>
          <div className="text-xs text-slate-500">
            Sale tiếp quản: {traces24h?.blockedHumanOverride ?? 0} • Tag-Gate:{" "}
            {traces24h?.blockedTagGate ?? 0}
          </div>
        </GlassSurfaceCard>

        <GlassSurfaceCard className="p-4 space-y-1">
          <div className="text-xs font-semibold text-slate-500">
            Luật & Bộ lọc đang hoạt động
          </div>
          <div className="text-2xl font-bold text-violet-600 dark:text-violet-400">
            {overview?.activeRules ?? 0} / {overview?.totalRules ?? 0}
          </div>
          <div className="text-xs text-slate-500">
            Bộ lọc nội dung lưu trữ: {overview?.totalSavedFilterViews ?? 0}
          </div>
        </GlassSurfaceCard>

        <GlassSurfaceCard className="p-4 space-y-1">
          <div className="text-xs font-semibold text-slate-500">
            Local AI Agent trực tuyến
          </div>
          <div className="text-2xl font-bold text-sky-600 dark:text-sky-400">
            {overview?.onlineAiAgents ?? 0} / {overview?.totalAiAgents ?? 0}
          </div>
          <div className="text-xs text-slate-500">
            Ngưỡng đệ quy tối đa:{" "}
            {overview?.governanceConfig?.maxAutomationRecursionDepth ?? 3} tầng
          </div>
        </GlassSurfaceCard>
      </div>

      {/* Lưới điều hướng 7 phân hệ tự động hóa */}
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
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {mod.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {mod.description}
                </p>
              </div>
              <Link
                href={mod.href}
                className="inline-flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-blue-400 pt-2 border-t border-slate-200/60 dark:border-white/10 hover:underline"
              >
                <span>Mở trang quản trị</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </GlassSurfaceCard>
          );
        })}
      </div>

      {/* Nhật ký thực thi mới nhất */}
      <GlassSurfaceCard className="p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Activity className="h-4 w-4 text-emerald-500" />
            10 lượt điều phối gần nhất
          </h3>
          <Link
            href={config.routes.private.automationTraces}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            Xem chi tiết toàn bộ
          </Link>
        </div>

        {traces.length === 0 ? (
          <p className="text-xs text-slate-500 py-6 text-center">
            Chưa có bản ghi thực thi nào được ghi nhận cho cửa hàng này.
          </p>
        ) : (
          <div className="divide-y divide-slate-200/60 dark:divide-white/10">
            {traces.map((trace) => (
              <div
                key={trace.id}
                className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-slate-900 dark:text-white truncate">
                    {trace.sourceName}
                  </div>
                  <div className="text-slate-500 truncate">
                    {trace.triggerTopic} • {trace.correlationId} •{" "}
                    {trace.durationMs}ms
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <GlassBadge variant={decisionVariant(trace.decisionStatus)}>
                    {trace.decisionStatus}
                  </GlassBadge>
                  {trace.sourceType === "RULE" && activeShopId && (
                    <button
                      type="button"
                      onClick={() => replayTrace(activeShopId, trace.id)}
                      className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-white/10 hover:bg-blue-500/15 text-slate-700 dark:text-slate-200 font-semibold"
                    >
                      Chạy lại
                    </button>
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

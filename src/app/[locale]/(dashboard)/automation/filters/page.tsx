/** biome-ignore-all lint/a11y/noLabelWithoutControl: <explanation> */
"use client";

import { useEffect, useState } from "react";
import { Filter, Pin, Plus, Sparkles, Trash2, Wrench } from "lucide-react";
import {
  GlassBadge,
  GlassEmptyState,
  GlassModal,
  GlassSectionHeader,
  GlassSurfaceCard,
  GlassTabs,
  PatternButton,
} from "@/components/toolkit";
import { DynamicContentFilterBuilderModal } from "@/components/automation/dynamic-content-filter-builder-modal";
import { Input } from "@/components/ui/input";
import { usePermissionStore } from "@/lib/stores/iam/use-permission-store";
import { useAutomationOrchestrationStore } from "@/lib/stores/automation-orchestration/use-automation-orchestration-store";
import type {
  DomainEventTopicType,
  ISavedFilterView,
  SavedFilterTargetScopeType,
} from "@/types/automation-orchestration";

const SCOPE_TABS: Array<{ id: SavedFilterTargetScopeType; label: string }> = [
  { id: "INBOX", label: "Hội thoại (Inbox)" },
  { id: "ORDERS", label: "Đơn hàng (POS/OMS)" },
  { id: "CUSTOMERS", label: "Khách hàng (CRM)" },
  { id: "AUTOMATION_LOGS", label: "Nhật ký tự động" },
];

export default function AutomationFiltersPage() {
  const activeShopId = usePermissionStore((s) => s.activeShopId);
  const savedFilterViews = useAutomationOrchestrationStore(
    (s) => s.savedFilterViews,
  );
  const isSubmitting = useAutomationOrchestrationStore((s) => s.isSubmitting);
  const fetchSavedFilterViews = useAutomationOrchestrationStore(
    (s) => s.fetchSavedFilterViews,
  );
  const updateSavedFilterView = useAutomationOrchestrationStore(
    (s) => s.updateSavedFilterView,
  );
  const deleteSavedFilterView = useAutomationOrchestrationStore(
    (s) => s.deleteSavedFilterView,
  );
  const promoteFilterViewToRule = useAutomationOrchestrationStore(
    (s) => s.promoteFilterViewToRule,
  );

  const [activeScope, setActiveScope] =
    useState<SavedFilterTargetScopeType>("INBOX");
  const [builderOpen, setBuilderOpen] = useState(false);
  const [editingView, setEditingView] = useState<ISavedFilterView | null>(null);

  const [promoteTarget, setPromoteTarget] = useState<ISavedFilterView | null>(
    null,
  );
  const [ruleCode, setRuleCode] = useState("");
  const [ruleName, setRuleName] = useState("");
  const [triggerTopic, setTriggerTopic] = useState<DomainEventTopicType>(
    "chat.message.inbound",
  );
  const [noteText, setNoteText] = useState("");

  useEffect(() => {
    if (!activeShopId) return;
    fetchSavedFilterViews(activeShopId, activeScope);
  }, [activeScope, activeShopId, fetchSavedFilterViews]);

  const handlePromote = async () => {
    if (!activeShopId || !promoteTarget || !ruleCode.trim()) return;
    const ok = await promoteFilterViewToRule(activeShopId, promoteTarget.id, {
      code: ruleCode.trim().toUpperCase(),
      name: ruleName.trim() || undefined,
      triggerTopic,
      actionsJson: [
        {
          id: `act_promote_${Date.now()}`,
          actionType: "ADD_INTERNAL_NOTE",
          isEnabled: true,
          internalNoteText:
            noteText.trim() ||
            `Khớp tự động với bộ lọc nội dung "${promoteTarget.name}"`,
        },
      ],
    });
    if (ok) {
      setPromoteTarget(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-5">
      <GlassSectionHeader
        icon={<Filter className="h-5 w-5" />}
        title="Bộ Lọc Nội Dung & Chế Độ Xem Tùy Biến (F15.9)"
        subtitle="Người bán tự cấu hình tiêu chí lọc nội dung tiếng Việt không dấu, Regex an toàn, ghim lên Tab Inbox và chuyển 1 chạm sang Luật tự động"
        actions={
          <PatternButton
            size="sm"
            rounded="full"
            onClick={() => {
              setEditingView(null);
              setBuilderOpen(true);
            }}
          >
            <Plus className="h-4 w-4 mr-1" />
            Tạo bộ lọc nội dung
          </PatternButton>
        }
      />

      <GlassTabs
        items={SCOPE_TABS.map((t) => ({ key: t.id, label: t.label }))}
        value={activeScope}
        onValueChange={(v) => setActiveScope(v as SavedFilterTargetScopeType)}
      />

      {savedFilterViews.length === 0 ? (
        <GlassSurfaceCard className="p-8">
          <GlassEmptyState
            icon={<Filter className="h-8 w-8 text-sky-500" />}
            title="Chưa có bộ lọc nội dung nào trong phạm vi này"
            description="Tạo bộ lọc đầu tiên để phân loại hội thoại hỏi giá sỉ, khiếu nại gấp hoặc khách đã gửi bill chuyển khoản."
            action={
              <PatternButton
                onClick={() => {
                  setEditingView(null);
                  setBuilderOpen(true);
                }}
              >
                <Plus className="h-4 w-4 mr-1" />
                Tạo bộ lọc đầu tiên
              </PatternButton>
            }
          />
        </GlassSurfaceCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {savedFilterViews.map((view) => (
            <GlassSurfaceCard
              key={view.id}
              className="p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {view.name}
                    </h3>
                    {view.description && (
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                        {view.description}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <GlassBadge variant="info">
                      {view.visibilityScope}
                    </GlassBadge>
                    {view.isPinnedToTabBar && (
                      <GlassBadge variant="success">Đã ghim</GlassBadge>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  {view.contentMatcherConfigJson?.keywords?.map((kw) => (
                    <span
                      key={kw}
                      className="px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-700 dark:text-blue-300 font-medium"
                    >
                      +{kw}
                    </span>
                  ))}
                  {view.contentMatcherConfigJson?.requiredIntents?.map(
                    (intent) => (
                      <GlassBadge key={intent} variant="primary">
                        {intent}
                      </GlassBadge>
                    ),
                  )}
                  {view.linkedAutomationRuleId && (
                    <GlassBadge variant="warning">
                      Đã liên kết Rule tự động
                    </GlassBadge>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-200/60 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setPromoteTarget(view);
                    setRuleCode(
                      `RULE_FILTER_${view.id.slice(0, 6).toUpperCase()}`,
                    );
                    setRuleName(`Tự động từ bộ lọc: ${view.name}`);
                    setNoteText("");
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Chuyển thành Luật tự động
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    title={
                      view.isPinnedToTabBar ? "Bỏ ghim Tab" : "Ghim lên Tab"
                    }
                    onClick={() => {
                      if (activeShopId) {
                        updateSavedFilterView(activeShopId, view.id, {
                          isPinnedToTabBar: !view.isPinnedToTabBar,
                        });
                      }
                    }}
                    className={`p-1.5 rounded-lg transition-colors ${
                      view.isPinnedToTabBar
                        ? "bg-emerald-500/15 text-emerald-600"
                        : "text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
                    }`}
                  >
                    <Pin className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingView(view);
                      setBuilderOpen(true);
                    }}
                    className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10"
                  >
                    <Wrench className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (activeShopId) {
                        deleteSavedFilterView(activeShopId, view.id);
                      }
                    }}
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </GlassSurfaceCard>
          ))}
        </div>
      )}

      {activeShopId && (
        <DynamicContentFilterBuilderModal
          open={builderOpen}
          onOpenChange={setBuilderOpen}
          shopId={activeShopId}
          initialScope={activeScope}
          editingView={editingView}
        />
      )}

      <GlassModal
        open={Boolean(promoteTarget)}
        onOpenChange={(open) => !open && setPromoteTarget(null)}
        title="Chuyển Bộ lọc Nội dung thành Luật Tự Động Hóa"
        description="Toàn bộ cây điều kiện AST của bộ lọc sẽ được kế thừa trực tiếp vào Automation Rule mới."
      >
        <div className="space-y-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold">Mã luật mới *</label>
            <Input
              value={ruleCode}
              onChange={(e) => setRuleCode(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">Tên luật tự động</label>
            <Input
              value={ruleName}
              onChange={(e) => setRuleName(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">Sự kiện kích hoạt</label>
            <select
              value={triggerTopic}
              onChange={(e) =>
                setTriggerTopic(e.target.value as DomainEventTopicType)
              }
              className="w-full h-9 rounded-lg border border-slate-200 dark:border-white/15 bg-white/80 dark:bg-slate-900/70 px-2.5 text-sm"
            >
              <option value="chat.message.inbound">
                Tin nhắn / bình luận khách mới
              </option>
              <option value="tag.assigned">Khi hội thoại được gắn Thẻ</option>
              <option value="oms.order.status_changed">
                Khi đơn hàng chuyển trạng thái
              </option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">
              Ghi chú nội bộ chèn tự động khi khớp
            </label>
            <Input
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="VD: Khách thuộc phân khúc bộ lọc ưu tiên..."
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setPromoteTarget(null)}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Hủy
            </button>
            <PatternButton
              disabled={isSubmitting || !ruleCode.trim()}
              onClick={handlePromote}
            >
              Chuyển thành Luật ngay
            </PatternButton>
          </div>
        </div>
      </GlassModal>
    </div>
  );
}

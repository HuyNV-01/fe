/** biome-ignore-all lint/a11y/noLabelWithoutControl: <explanation> */
"use client";

import { useEffect, useState } from "react";
import { Play, Plus, Sparkles, Trash2, Wrench } from "lucide-react";
import {
  GlassAlert,
  GlassBadge,
  GlassEmptyState,
  GlassModal,
  GlassSectionHeader,
  GlassSurfaceCard,
  GlassTabs,
  PatternButton,
  Switch,
} from "@/components/toolkit";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { usePermissionStore } from "@/lib/stores/iam/use-permission-store";
import { useAutomationOrchestrationStore } from "@/lib/stores/automation-orchestration/use-automation-orchestration-store";
import type {
  AutomationDomainGroupType,
  DomainEventTopicType,
  ExtendedTagWorkflowActionType,
  IAutomationActionItem,
  IAutomationRule,
  IDryRunAutomationRuleResult,
} from "@/types/automation-orchestration";

const DOMAIN_TABS: Array<{ id: string; label: string }> = [
  { id: "ALL", label: "Tất cả" },
  { id: "INBOX_TAG", label: "Inbox & Thẻ" },
  { id: "BOT_FLOW", label: "Botcake Flow" },
  { id: "AI_AGENT", label: "AI Agent" },
  { id: "POS_ORDER_STATUS", label: "POS & Đơn hàng" },
  { id: "CRM_LOYALTY", label: "CRM & Hạng" },
  { id: "CONTENT_MODERATION", label: "Lọc nội dung" },
];

const TRIGGER_TOPIC_OPTIONS: Array<{
  value: DomainEventTopicType;
  label: string;
}> = [
  {
    value: "chat.message.inbound",
    label: "Khách gửi tin nhắn / bình luận mới",
  },
  { value: "tag.assigned", label: "Hội thoại được gắn Thẻ (Tag)" },
  { value: "tag.removed", label: "Hội thoại bị gỡ Thẻ (Tag)" },
  { value: "pos.draft.created", label: "Tạo đơn nháp POS" },
  { value: "pos.order.created", label: "Tạo đơn hàng POS thành công" },
  { value: "pos.vietqr.paid", label: "Khách thanh toán VietQR thành công" },
  {
    value: "oms.order.status_changed",
    label: "Đơn hàng chuyển trạng thái OMS",
  },
  {
    value: "carrier.delivery.failed",
    label: "Đơn vị vận chuyển báo giao thất bại",
  },
  { value: "oms.cod_batch.reconciled", label: "Đối soát phiên COD thành công" },
];

const ACTION_TYPE_OPTIONS: Array<{
  value: ExtendedTagWorkflowActionType;
  label: string;
}> = [
  { value: "TRIGGER_BOT_FLOW", label: "Kích hoạt kịch bản Botcake DAG" },
  { value: "ENROLL_BOT_SEQUENCE", label: "Đưa vào chuỗi chăm sóc 24h" },
  { value: "CANCEL_BOT_SEQUENCE", label: "Hủy chuỗi chăm sóc đang chạy" },
  {
    value: "SET_AI_AGENT_MODE",
    label: "Chuyển chế độ AI (Autopilot/Copilot/Human)",
  },
  {
    value: "DISPATCH_AI_AGENT_TASK",
    label: "Giao tác vụ tư vấn cho Local AI Agent",
  },
  { value: "SYNC_ORDER_TAG_AND_STATUS", label: "Đồng bộ Thẻ đơn hàng POS/OMS" },
  { value: "SEND_ZALO_ZNS_FALLBACK", label: "Gửi thông báo Zalo ZNS Fallback" },
  { value: "AUTO_ADD_OR_REMOVE_TAGS", label: "Tự động gắn / gỡ Thẻ hội thoại" },
  { value: "ASSIGN_AGENT_OR_TEAM", label: "Phân công nhân sự / nhóm Sale" },
  { value: "ADD_INTERNAL_NOTE", label: "Chèn ghi chú nội bộ" },
  { value: "SET_SNOOZE", label: "Hẹn nhắc chăm sóc lại (Snooze)" },
  { value: "UPDATE_CUSTOMER_TIER", label: "Cập nhật hạng khách hàng CRM" },
  { value: "ADD_LOYALTY_POINTS", label: "Cộng / trừ điểm thành viên" },
  { value: "EMIT_SOCKET_ALERT", label: "Phát cảnh báo Realtime cho Sale" },
];

export default function AutomationRulesPage() {
  const activeShopId = usePermissionStore((s) => s.activeShopId);
  const rules = useAutomationOrchestrationStore((s) => s.rules);
  const isSubmitting = useAutomationOrchestrationStore((s) => s.isSubmitting);
  const fetchRules = useAutomationOrchestrationStore((s) => s.fetchRules);
  const createRule = useAutomationOrchestrationStore((s) => s.createRule);
  const updateRule = useAutomationOrchestrationStore((s) => s.updateRule);
  const deleteRule = useAutomationOrchestrationStore((s) => s.deleteRule);
  const dryRunRule = useAutomationOrchestrationStore((s) => s.dryRunRule);

  const [selectedDomain, setSelectedDomain] = useState<string>("ALL");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<IAutomationRule | null>(null);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [domainGroup, setDomainGroup] =
    useState<AutomationDomainGroupType>("INBOX_TAG");
  const [triggerTopic, setTriggerTopic] = useState<DomainEventTopicType>(
    "chat.message.inbound",
  );
  const [keywordsText, setKeywordsText] = useState("");
  const [priority, setPriority] = useState("100");
  const [cooldownSeconds, setCooldownSeconds] = useState("0");
  const [bypassHumanOverride, setBypassHumanOverride] = useState(false);
  const [actionType, setActionType] =
    useState<ExtendedTagWorkflowActionType>("ADD_INTERNAL_NOTE");
  const [actionParamText, setActionParamText] = useState("");

  const [dryRunTarget, setDryRunTarget] = useState<IAutomationRule | null>(
    null,
  );
  const [sampleMessageText, setSampleMessageText] = useState("");
  const [sampleOrderStatus, setSampleOrderStatus] = useState("");
  const [dryRunResult, setDryRunResult] =
    useState<IDryRunAutomationRuleResult | null>(null);

  useEffect(() => {
    if (!activeShopId) return;
    fetchRules(
      activeShopId,
      selectedDomain === "ALL"
        ? undefined
        : (selectedDomain as AutomationDomainGroupType),
    );
  }, [activeShopId, fetchRules, selectedDomain]);

  const openCreateModal = () => {
    setEditingRule(null);
    setCode("");
    setName("");
    setDescription("");
    setDomainGroup("INBOX_TAG");
    setTriggerTopic("chat.message.inbound");
    setKeywordsText("");
    setPriority("100");
    setCooldownSeconds("0");
    setBypassHumanOverride(false);
    setActionType("ADD_INTERNAL_NOTE");
    setActionParamText("");
    setEditorOpen(true);
  };

  const openEditModal = (rule: IAutomationRule) => {
    setEditingRule(rule);
    setCode(rule.code);
    setName(rule.name);
    setDescription(rule.description || "");
    setDomainGroup(rule.domainGroup);
    setTriggerTopic(rule.triggerTopic);
    setKeywordsText((rule.triggerFilterJson?.keywords || []).join(", "));
    setPriority(String(rule.priority));
    setCooldownSeconds(String(rule.cooldownSeconds));
    setBypassHumanOverride(rule.bypassHumanOverride);
    const firstAction = rule.actionsJson?.[0];
    setActionType(firstAction?.actionType || "ADD_INTERNAL_NOTE");
    setActionParamText(
      firstAction?.internalNoteText ||
        firstAction?.targetFlowId ||
        firstAction?.targetSequenceFlowId ||
        firstAction?.znsTemplateId ||
        firstAction?.aiHandlingMode ||
        firstAction?.alertMessage ||
        (firstAction?.orderTagLabels || []).join(", ") ||
        "",
    );
    setEditorOpen(true);
  };

  const buildSingleAction = (): IAutomationActionItem => {
    const base: IAutomationActionItem = {
      id: `act_${Date.now()}`,
      actionType,
      isEnabled: true,
    };
    const val = actionParamText.trim();
    switch (actionType) {
      case "TRIGGER_BOT_FLOW":
        base.targetFlowId = val;
        break;
      case "ENROLL_BOT_SEQUENCE":
        base.targetSequenceFlowId = val;
        break;
      case "CANCEL_BOT_SEQUENCE":
        base.cancelSequenceReason = val || "Hủy tự động theo luật điều phối";
        break;
      case "SET_AI_AGENT_MODE":
        base.aiHandlingMode = (val || "HUMAN_ONLY") as
          | "AUTOPILOT"
          | "COPILOT"
          | "HUMAN_ONLY";
        break;
      case "DISPATCH_AI_AGENT_TASK":
        base.aiTaskPrompt = val;
        break;
      case "SYNC_ORDER_TAG_AND_STATUS":
        base.orderTagLabels = val
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        break;
      case "SEND_ZALO_ZNS_FALLBACK":
        base.znsTemplateId = val;
        break;
      case "EMIT_SOCKET_ALERT":
        base.alertMessage = val;
        break;
      default:
        base.internalNoteText = val || `Thực thi tự động từ luật ${name}`;
        break;
    }
    return base;
  };

  const handleSaveRule = async () => {
    if (!activeShopId || !name.trim()) return;
    const keywords = keywordsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const actionsJson = [buildSingleAction()];
    const triggerFilterJson = keywords.length > 0 ? { keywords } : undefined;

    if (editingRule) {
      const updated = await updateRule(activeShopId, editingRule.id, {
        name: name.trim(),
        description: description.trim() || undefined,
        domainGroup,
        triggerTopic,
        triggerFilterJson: triggerFilterJson || null,
        actionsJson,
        priority: Number(priority || 100),
        cooldownSeconds: Number(cooldownSeconds || 0),
        bypassHumanOverride,
      });
      if (updated) setEditorOpen(false);
    } else {
      if (!code.trim()) return;
      const created = await createRule(activeShopId, {
        code: code.trim().toUpperCase(),
        name: name.trim(),
        description: description.trim() || undefined,
        domainGroup,
        triggerTopic,
        triggerFilterJson,
        actionsJson,
        priority: Number(priority || 100),
        cooldownSeconds: Number(cooldownSeconds || 0),
        bypassHumanOverride,
        isActive: true,
      });
      if (created) setEditorOpen(false);
    }
  };

  const handleRunDryRun = async () => {
    if (!activeShopId || !dryRunTarget) return;
    const res = await dryRunRule(activeShopId, dryRunTarget.id, {
      sampleMessageText: sampleMessageText || undefined,
      sampleOrderStatus: sampleOrderStatus || undefined,
    });
    setDryRunResult(res);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-5">
      <GlassSectionHeader
        icon={<Sparkles className="h-5 w-5" />}
        title="Luật Điều Phối Tự Động Hóa Đa Chiều (Rule Engine)"
        subtitle="Thiết lập kịch bản tự động xuyên suốt Inbox, Tag, Botcake, AI Agent và POS/OMS với kiểm định chống vòng lặp"
        actions={
          <PatternButton size="sm" rounded="full" onClick={openCreateModal}>
            <Plus className="h-4 w-4 mr-1" />
            Tạo luật điều phối
          </PatternButton>
        }
      />

      <GlassTabs
        items={DOMAIN_TABS.map((tab) => ({ key: tab.id, label: tab.label }))}
        value={selectedDomain}
        onValueChange={setSelectedDomain}
      />

      {rules.length === 0 ? (
        <GlassSurfaceCard className="p-8">
          <GlassEmptyState
            icon={<Sparkles className="h-8 w-8 text-violet-500" />}
            title="Chưa có luật điều phối nào trong nhóm này"
            description="Tạo luật đầu tiên để tự động liên kết Tin nhắn, Thẻ, Botcake Flow, AI Agent và Đơn hàng POS/OMS."
            action={
              <PatternButton onClick={openCreateModal}>
                <Plus className="h-4 w-4 mr-1" />
                Tạo luật đầu tiên
              </PatternButton>
            }
          />
        </GlassSurfaceCard>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {rules.map((rule) => (
            <GlassSurfaceCard
              key={rule.id}
              className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-sm text-slate-900 dark:text-white">
                    {rule.name}
                  </span>
                  <GlassBadge variant="secondary">{rule.code}</GlassBadge>
                  <GlassBadge variant="info">{rule.domainGroup}</GlassBadge>
                  {rule.bypassHumanOverride && (
                    <GlassBadge variant="warning">
                      Vượt Human-Override
                    </GlassBadge>
                  )}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  Sự kiện: <strong>{rule.triggerTopic}</strong> • Ưu tiên:{" "}
                  {rule.priority} • Cooldown: {rule.cooldownSeconds}s • Đã chạy:{" "}
                  <strong>{rule.executionCount}</strong> lần
                </div>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {(rule.actionsJson || []).map((act) => (
                    <GlassBadge key={act.id} variant="primary">
                      {act.actionType}
                    </GlassBadge>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Switch
                  checked={rule.isActive}
                  onCheckedChange={(checked) => {
                    if (activeShopId) {
                      updateRule(activeShopId, rule.id, { isActive: checked });
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    setDryRunTarget(rule);
                    setDryRunResult(null);
                    setSampleMessageText("");
                    setSampleOrderStatus("");
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25"
                >
                  <Play className="h-3.5 w-3.5" />
                  Dry-Run
                </button>
                <button
                  type="button"
                  onClick={() => openEditModal(rule)}
                  className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <Wrench className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (activeShopId) deleteRule(activeShopId, rule.id);
                  }}
                  className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </GlassSurfaceCard>
          ))}
        </div>
      )}

      {/* Modal tạo / sửa luật */}
      <GlassModal
        open={editorOpen}
        onOpenChange={setEditorOpen}
        title={
          editingRule
            ? `Chỉnh sửa luật: ${editingRule.code}`
            : "Tạo Luật Điều Phối Tự Động Hóa Mới"
        }
        size="lg"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold">Mã luật *</label>
              <Input
                disabled={Boolean(editingRule)}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="VD: AUTO_ZNS_DELIVERY_FAILED"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">Tên luật *</label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="VD: Giao thất bại -> Gửi Zalo ZNS giải cứu"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold">Nhóm phân hệ</label>
              <select
                value={domainGroup}
                onChange={(e) =>
                  setDomainGroup(e.target.value as AutomationDomainGroupType)
                }
                className="w-full h-9 rounded-lg border border-slate-200 dark:border-white/15 bg-white/80 dark:bg-slate-900/70 px-2.5 text-sm"
              >
                {DOMAIN_TABS.filter((d) => d.id !== "ALL").map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label}
                  </option>
                ))}
              </select>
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
                {TRIGGER_TOPIC_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">
              Từ khóa kích hoạt nhanh (tùy chọn, phân cách dấu phẩy)
            </label>
            <Input
              value={keywordsText}
              onChange={(e) => setKeywordsText(e.target.value)}
              placeholder="VD: khieu nai, hoan tien, hang loi"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold">
                Hành động thực thi
              </label>
              <select
                value={actionType}
                onChange={(e) =>
                  setActionType(e.target.value as ExtendedTagWorkflowActionType)
                }
                className="w-full h-9 rounded-lg border border-slate-200 dark:border-white/15 bg-white/80 dark:bg-slate-900/70 px-2.5 text-sm"
              >
                {ACTION_TYPE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">
                Tham số hành động (Flow ID / ZNS ID / Mode / Ghi chú)
              </label>
              <Input
                value={actionParamText}
                onChange={(e) => setActionParamText(e.target.value)}
                placeholder="Nhập tham số tương ứng với hành động đã chọn"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
            <div className="space-y-1">
              <label className="text-xs font-semibold">
                Độ ưu tiên (1-1000)
              </label>
              <Input
                type="number"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">Cooldown (giây)</label>
              <Input
                type="number"
                value={cooldownSeconds}
                onChange={(e) => setCooldownSeconds(e.target.value)}
              />
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-100/70 dark:bg-white/5 mt-4">
              <span className="text-xs font-semibold">Vượt Human-Override</span>
              <Switch
                checked={bypassHumanOverride}
                onCheckedChange={setBypassHumanOverride}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">Mô tả</label>
            <Textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Hủy
            </button>
            <PatternButton
              disabled={isSubmitting || !name.trim()}
              onClick={handleSaveRule}
            >
              {editingRule ? "Lưu thay đổi" : "Tạo luật"}
            </PatternButton>
          </div>
        </div>
      </GlassModal>

      {/* Modal giả lập Dry-Run */}
      <GlassModal
        open={Boolean(dryRunTarget)}
        onOpenChange={(open) => !open && setDryRunTarget(null)}
        title={`Giả lập (Dry-Run): ${dryRunTarget?.name || ""}`}
        description="Kiểm thử điều kiện khớp và kết quả phân xử 3 tầng mà không gửi tin nhắn thật ra bên ngoài."
      >
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold">
              Tin nhắn mẫu của khách hàng
            </label>
            <Textarea
              rows={3}
              value={sampleMessageText}
              onChange={(e) => setSampleMessageText(e.target.value)}
              placeholder="Nhập thử câu khách chat, VD: Shop ơi cho mình hỏi giá sỉ mã AO01 nhé"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">
              Trạng thái đơn mẫu (nếu test luật OMS)
            </label>
            <Input
              value={sampleOrderStatus}
              onChange={(e) => setSampleOrderStatus(e.target.value)}
              placeholder="VD: DELIVERY_FAILED_RESCUE hoặc CONFIRMED"
            />
          </div>

          {dryRunResult && (
            <GlassAlert
              variant={dryRunResult.wouldTrigger ? "success" : "warning"}
              title={
                dryRunResult.wouldTrigger
                  ? "KẾT QUẢ: SẼ KÍCH HOẠT THỰC THI"
                  : `KẾT QUẢ: KHÔNG KÍCH HOẠT (${dryRunResult.arbitrationDecision})`
              }
              description={
                dryRunResult.arbitrationReason ||
                `Khớp Trigger: ${dryRunResult.matchedTriggerFilter ? "Có" : "Không"} • Khớp AST: ${dryRunResult.matchedConditions ? "Có" : "Không"} • Số hành động dự kiến: ${dryRunResult.plannedActions.length}`
              }
            />
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDryRunTarget(null)}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Đóng
            </button>
            <PatternButton disabled={isSubmitting} onClick={handleRunDryRun}>
              <Play className="h-4 w-4 mr-1" />
              Chạy giả lập ngay
            </PatternButton>
          </div>
        </div>
      </GlassModal>
    </div>
  );
}

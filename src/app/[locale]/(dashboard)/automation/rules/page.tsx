/** biome-ignore-all lint/a11y/noLabelWithoutControl: <explanation> */
"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Play, Plus, Sparkles, Trash2, Wrench } from "lucide-react";
import {
  ContentSelect,
  GlassAlert,
  GlassBadge,
  GlassEmptyState,
  GlassIconButton,
  GlassModal,
  GlassSectionHeader,
  GlassSurfaceCard,
  GlassTabs,
  ItemSelect,
  PatternButton,
  Switch,
  TriggerSelect,
  TruncatedText,
} from "@/components/toolkit";
import { Input } from "@/components/ui/input";
import { Select, SelectValue } from "@/components/ui/select";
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

const DOMAIN_TAB_IDS = [
  "ALL",
  "INBOX_TAG",
  "BOT_FLOW",
  "AI_AGENT",
  "POS_ORDER_STATUS",
  "CRM_LOYALTY",
  "CONTENT_MODERATION",
] as const;

const TRIGGER_TOPIC_VALUES: DomainEventTopicType[] = [
  "chat.message.inbound",
  "tag.assigned",
  "tag.removed",
  "pos.draft.created",
  "pos.order.created",
  "pos.vietqr.paid",
  "oms.order.status_changed",
  "carrier.delivery.failed",
  "oms.cod_batch.reconciled",
];

const ACTION_TYPE_VALUES: ExtendedTagWorkflowActionType[] = [
  "TRIGGER_BOT_FLOW",
  "ENROLL_BOT_SEQUENCE",
  "CANCEL_BOT_SEQUENCE",
  "SET_AI_AGENT_MODE",
  "DISPATCH_AI_AGENT_TASK",
  "SYNC_ORDER_TAG_AND_STATUS",
  "SEND_ZALO_ZNS_FALLBACK",
  "AUTO_ADD_OR_REMOVE_TAGS",
  "ASSIGN_AGENT_OR_TEAM",
  "ADD_INTERNAL_NOTE",
  "SET_SNOOZE",
  "UPDATE_CUSTOMER_TIER",
  "ADD_LOYALTY_POINTS",
  "EMIT_SOCKET_ALERT",
];

export default function AutomationRulesPage() {
  const t = useTranslations("AutomationOrchestration");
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
        base.cancelSequenceReason =
          val || t("rules.defaultCancelSequenceReason");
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
        base.internalNoteText = val || t("rules.defaultInternalNote", { name });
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
        title={t("rules.title")}
        subtitle={t("rules.subtitle")}
        actions={
          <PatternButton
            type="button"
            size="sm"
            variant="solid"
            color="primary"
            rounded="full"
            icon={<Plus className="w-3.5 h-3.5" />}
            onClick={openCreateModal}
          >
            {t("rules.createBtn")}
          </PatternButton>
        }
      />

      <GlassTabs
        items={DOMAIN_TAB_IDS.map((tabId) => ({
          key: tabId,
          label: t(`rules.domains.${tabId}`),
        }))}
        value={selectedDomain}
        onValueChange={setSelectedDomain}
      />

      {rules.length === 0 ? (
        <GlassSurfaceCard className="p-8">
          <GlassEmptyState
            icon={<Sparkles className="h-8 w-8 text-violet-500" />}
            title={t("rules.emptyTitle")}
            description={t("rules.emptyDescription")}
            action={
              <PatternButton
                type="button"
                size="sm"
                variant="solid"
                color="primary"
                rounded="full"
                icon={<Plus className="w-3.5 h-3.5" />}
                onClick={openCreateModal}
              >
                {t("rules.createFirstBtn")}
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
                  <TruncatedText className="font-bold text-sm text-slate-900 dark:text-white">
                    {rule.name}
                  </TruncatedText>
                  <GlassBadge variant="secondary">{rule.code}</GlassBadge>
                  <GlassBadge variant="info">{rule.domainGroup}</GlassBadge>
                  {rule.bypassHumanOverride && (
                    <GlassBadge variant="warning">
                      {t("rules.bypassOverrideBadge")}
                    </GlassBadge>
                  )}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  {t("rules.ruleMetaSummary", {
                    topic: rule.triggerTopic,
                    priority: rule.priority,
                    cooldown: rule.cooldownSeconds,
                    count: rule.executionCount,
                  })}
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
                <PatternButton
                  type="button"
                  size="sm"
                  variant="glass"
                  color="success"
                  rounded="full"
                  icon={<Play className="w-3.5 h-3.5" />}
                  onClick={() => {
                    setDryRunTarget(rule);
                    setDryRunResult(null);
                    setSampleMessageText("");
                    setSampleOrderStatus("");
                  }}
                >
                  {t("rules.dryRunBtn")}
                </PatternButton>
                <GlassIconButton
                  size="sm"
                  variant="ghost"
                  color="neutral"
                  tooltip={t("rules.editTooltip")}
                  icon={<Wrench className="w-4 h-4" />}
                  onClick={() => openEditModal(rule)}
                />
                <GlassIconButton
                  size="sm"
                  variant="ghost"
                  color="danger"
                  tooltip={t("rules.deleteTooltip")}
                  icon={<Trash2 className="w-4 h-4" />}
                  onClick={() => {
                    if (activeShopId) deleteRule(activeShopId, rule.id);
                  }}
                />
              </div>
            </GlassSurfaceCard>
          ))}
        </div>
      )}

      <GlassModal
        open={editorOpen}
        onOpenChange={setEditorOpen}
        title={
          editingRule
            ? t("rules.editorModal.editTitle", { code: editingRule.code })
            : t("rules.editorModal.createTitle")
        }
        size="lg"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold">
                {t("rules.editorModal.codeLabel")}
              </label>
              <Input
                disabled={Boolean(editingRule)}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder={t("rules.editorModal.codePlaceholder")}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">
                {t("rules.editorModal.nameLabel")}
              </label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("rules.editorModal.namePlaceholder")}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold">
                {t("rules.editorModal.domainGroupLabel")}
              </label>
              <Select
                value={domainGroup}
                onValueChange={(v) =>
                  setDomainGroup(v as AutomationDomainGroupType)
                }
              >
                <TriggerSelect fluid enableGlassAnchor className="h-9 text-xs">
                  <SelectValue />
                </TriggerSelect>
                <ContentSelect>
                  {DOMAIN_TAB_IDS.filter((d) => d !== "ALL").map((d) => (
                    <ItemSelect key={d} value={d}>
                      {t(`rules.domains.${d}`)}
                    </ItemSelect>
                  ))}
                </ContentSelect>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">
                {t("rules.editorModal.triggerTopicLabel")}
              </label>
              <Select
                value={triggerTopic}
                onValueChange={(v) =>
                  setTriggerTopic(v as DomainEventTopicType)
                }
              >
                <TriggerSelect fluid enableGlassAnchor className="h-9 text-xs">
                  <SelectValue />
                </TriggerSelect>
                <ContentSelect>
                  {TRIGGER_TOPIC_VALUES.map((topic) => (
                    <ItemSelect key={topic} value={topic}>
                      {t(`rules.triggerTopics.${topic}`)}
                    </ItemSelect>
                  ))}
                </ContentSelect>
              </Select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">
              {t("rules.editorModal.keywordsLabel")}
            </label>
            <Input
              value={keywordsText}
              onChange={(e) => setKeywordsText(e.target.value)}
              placeholder={t("rules.editorModal.keywordsPlaceholder")}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold">
                {t("rules.editorModal.actionTypeLabel")}
              </label>
              <Select
                value={actionType}
                onValueChange={(v) =>
                  setActionType(v as ExtendedTagWorkflowActionType)
                }
              >
                <TriggerSelect fluid enableGlassAnchor className="h-9 text-xs">
                  <SelectValue />
                </TriggerSelect>
                <ContentSelect>
                  {ACTION_TYPE_VALUES.map((act) => (
                    <ItemSelect key={act} value={act}>
                      {t(`rules.actionTypes.${act}`)}
                    </ItemSelect>
                  ))}
                </ContentSelect>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">
                {t("rules.editorModal.actionParamLabel")}
              </label>
              <Input
                value={actionParamText}
                onChange={(e) => setActionParamText(e.target.value)}
                placeholder={t("rules.editorModal.actionParamPlaceholder")}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
            <div className="space-y-1">
              <label className="text-xs font-semibold">
                {t("rules.editorModal.priorityLabel")}
              </label>
              <Input
                type="number"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold">
                {t("rules.editorModal.cooldownLabel")}
              </label>
              <Input
                type="number"
                value={cooldownSeconds}
                onChange={(e) => setCooldownSeconds(e.target.value)}
              />
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-100/70 dark:bg-white/5 mt-4">
              <TruncatedText className="text-xs font-semibold">
                {t("rules.bypassOverrideBadge")}
              </TruncatedText>
              <Switch
                checked={bypassHumanOverride}
                onCheckedChange={setBypassHumanOverride}
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold">
              {t("rules.editorModal.descriptionLabel")}
            </label>
            <Textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <PatternButton
              type="button"
              size="sm"
              variant="ghost"
              color="neutral"
              rounded="full"
              onClick={() => setEditorOpen(false)}
            >
              {t("common.cancelBtn")}
            </PatternButton>
            <PatternButton
              type="button"
              size="sm"
              variant="solid"
              color="primary"
              rounded="full"
              isLoading={isSubmitting}
              disabled={!name.trim() || (!editingRule && !code.trim())}
              onClick={handleSaveRule}
            >
              {editingRule
                ? t("rules.editorModal.saveBtn")
                : t("rules.editorModal.createSubmitBtn")}
            </PatternButton>
          </div>
        </div>
      </GlassModal>

      <GlassModal
        open={Boolean(dryRunTarget)}
        onOpenChange={(open) => !open && setDryRunTarget(null)}
        title={t("rules.dryRunModal.title", {
          name: dryRunTarget?.name || "",
        })}
        description={t("rules.dryRunModal.description")}
      >
        <div className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold">
              {t("rules.dryRunModal.sampleMessageLabel")}
            </label>
            <Textarea
              rows={3}
              value={sampleMessageText}
              onChange={(e) => setSampleMessageText(e.target.value)}
              placeholder={t("rules.dryRunModal.sampleMessagePlaceholder")}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">
              {t("rules.dryRunModal.sampleOrderStatusLabel")}
            </label>
            <Input
              value={sampleOrderStatus}
              onChange={(e) => setSampleOrderStatus(e.target.value)}
              placeholder={t("rules.dryRunModal.sampleOrderStatusPlaceholder")}
            />
          </div>

          {dryRunResult && (
            <GlassAlert
              variant={dryRunResult.wouldTrigger ? "success" : "warning"}
              title={
                dryRunResult.wouldTrigger
                  ? t("rules.dryRunModal.resultTriggered")
                  : t("rules.dryRunModal.resultNotTriggered", {
                      decision: dryRunResult.arbitrationDecision,
                    })
              }
              description={
                dryRunResult.arbitrationReason ||
                t("rules.dryRunModal.resultSummary", {
                  triggerMatched: dryRunResult.matchedTriggerFilter
                    ? t("common.yes")
                    : t("common.no"),
                  astMatched: dryRunResult.matchedConditions
                    ? t("common.yes")
                    : t("common.no"),
                  actionCount: dryRunResult.plannedActions.length,
                })
              }
            />
          )}

          <div className="flex justify-end gap-2">
            <PatternButton
              type="button"
              size="sm"
              variant="ghost"
              color="neutral"
              rounded="full"
              onClick={() => setDryRunTarget(null)}
            >
              {t("common.closeBtn")}
            </PatternButton>
            <PatternButton
              type="button"
              size="sm"
              variant="solid"
              color="primary"
              rounded="full"
              isLoading={isSubmitting}
              icon={<Play className="w-3.5 h-3.5" />}
              onClick={handleRunDryRun}
            >
              {t("rules.dryRunModal.runBtn")}
            </PatternButton>
          </div>
        </div>
      </GlassModal>
    </div>
  );
}

/** biome-ignore-all lint/a11y/noLabelWithoutControl: <explanation> */
"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Filter, Pin, Plus, Sparkles, Trash2, Wrench } from "lucide-react";
import {
  ContentSelect,
  GlassBadge,
  GlassEmptyState,
  GlassIconButton,
  GlassModal,
  GlassSectionHeader,
  GlassSurfaceCard,
  GlassTabs,
  ItemSelect,
  PatternButton,
  TriggerSelect,
  TruncatedText,
} from "@/components/toolkit";
import { DynamicContentFilterBuilderModal } from "@/components/automation/dynamic-content-filter-builder-modal";
import { Input } from "@/components/ui/input";
import { Select, SelectValue } from "@/components/ui/select";
import { usePermissionStore } from "@/lib/stores/iam/use-permission-store";
import { useAutomationOrchestrationStore } from "@/lib/stores/automation-orchestration/use-automation-orchestration-store";
import type {
  DomainEventTopicType,
  ISavedFilterView,
  SavedFilterTargetScopeType,
} from "@/types/automation-orchestration";

const SCOPE_TABS: SavedFilterTargetScopeType[] = [
  "INBOX",
  "ORDERS",
  "CUSTOMERS",
  "AUTOMATION_LOGS",
];

const PROMOTE_TRIGGER_TOPICS: DomainEventTopicType[] = [
  "chat.message.inbound",
  "tag.assigned",
  "oms.order.status_changed",
];

export default function AutomationFiltersPage() {
  const t = useTranslations("AutomationOrchestration");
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
            t("filters.promoteModal.defaultInternalNote", {
              name: promoteTarget.name,
            }),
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
        title={t("filters.title")}
        subtitle={t("filters.subtitle")}
        actions={
          <PatternButton
            type="button"
            size="sm"
            variant="solid"
            color="primary"
            rounded="full"
            icon={<Plus className="w-3.5 h-3.5" />}
            onClick={() => {
              setEditingView(null);
              setBuilderOpen(true);
            }}
          >
            {t("filters.createBtn")}
          </PatternButton>
        }
      />

      <GlassTabs
        items={SCOPE_TABS.map((scope) => ({
          key: scope,
          label: t(`scopes.${scope}`),
        }))}
        value={activeScope}
        onValueChange={(v) => setActiveScope(v as SavedFilterTargetScopeType)}
      />

      {savedFilterViews.length === 0 ? (
        <GlassSurfaceCard className="p-8">
          <GlassEmptyState
            icon={<Filter className="h-8 w-8 text-sky-500" />}
            title={t("filters.emptyTitle")}
            description={t("filters.emptyDescription")}
            action={
              <PatternButton
                type="button"
                size="sm"
                variant="solid"
                color="primary"
                rounded="full"
                icon={<Plus className="w-3.5 h-3.5" />}
                onClick={() => {
                  setEditingView(null);
                  setBuilderOpen(true);
                }}
              >
                {t("filters.createFirstBtn")}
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
                    <TruncatedText
                      as="h3"
                      className="text-sm font-bold text-slate-900 dark:text-white"
                    >
                      {view.name}
                    </TruncatedText>
                    {view.description && (
                      <TruncatedText
                        as="p"
                        lines={2}
                        className="text-xs text-slate-500 mt-0.5"
                      >
                        {view.description}
                      </TruncatedText>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <GlassBadge variant="info">
                      {view.visibilityScope}
                    </GlassBadge>
                    {view.isPinnedToTabBar && (
                      <GlassBadge variant="success">
                        {t("filters.pinnedBadge")}
                      </GlassBadge>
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
                      {t("filters.linkedRuleBadge")}
                    </GlassBadge>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-200/60 dark:border-white/10">
                <PatternButton
                  type="button"
                  size="sm"
                  variant="ghost"
                  color="primary"
                  rounded="full"
                  className="h-7 px-2.5 text-xs text-violet-600 dark:text-violet-400"
                  icon={<Sparkles className="w-3.5 h-3.5" />}
                  onClick={() => {
                    setPromoteTarget(view);
                    setRuleCode(
                      `RULE_FILTER_${view.id.slice(0, 6).toUpperCase()}`,
                    );
                    setRuleName(
                      t("filters.promoteModal.defaultRuleName", {
                        name: view.name,
                      }),
                    );
                    setNoteText("");
                  }}
                >
                  {t("filters.promoteBtn")}
                </PatternButton>

                <div className="flex items-center gap-1.5 shrink-0">
                  <GlassIconButton
                    size="sm"
                    variant={view.isPinnedToTabBar ? "glass" : "ghost"}
                    color={view.isPinnedToTabBar ? "success" : "neutral"}
                    tooltip={
                      view.isPinnedToTabBar
                        ? t("filters.unpinTooltip")
                        : t("filters.pinTooltip")
                    }
                    icon={<Pin className="w-3.5 h-3.5" />}
                    onClick={() => {
                      if (activeShopId) {
                        updateSavedFilterView(activeShopId, view.id, {
                          isPinnedToTabBar: !view.isPinnedToTabBar,
                        });
                      }
                    }}
                  />
                  <GlassIconButton
                    size="sm"
                    variant="ghost"
                    color="neutral"
                    tooltip={t("filters.editTooltip")}
                    icon={<Wrench className="w-3.5 h-3.5" />}
                    onClick={() => {
                      setEditingView(view);
                      setBuilderOpen(true);
                    }}
                  />
                  <GlassIconButton
                    size="sm"
                    variant="ghost"
                    color="danger"
                    tooltip={t("filters.deleteTooltip")}
                    icon={<Trash2 className="w-3.5 h-3.5" />}
                    onClick={() => {
                      if (activeShopId) {
                        deleteSavedFilterView(activeShopId, view.id);
                      }
                    }}
                  />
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
        title={t("filters.promoteModal.title")}
        description={t("filters.promoteModal.description")}
      >
        <div className="space-y-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold">
              {t("filters.promoteModal.ruleCodeLabel")}
            </label>
            <Input
              value={ruleCode}
              onChange={(e) => setRuleCode(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">
              {t("filters.promoteModal.ruleNameLabel")}
            </label>
            <Input
              value={ruleName}
              onChange={(e) => setRuleName(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">
              {t("filters.promoteModal.triggerTopicLabel")}
            </label>
            <Select
              value={triggerTopic}
              onValueChange={(v) => setTriggerTopic(v as DomainEventTopicType)}
            >
              <TriggerSelect fluid enableGlassAnchor className="h-9 text-xs">
                <SelectValue />
              </TriggerSelect>
              <ContentSelect>
                {PROMOTE_TRIGGER_TOPICS.map((topic) => (
                  <ItemSelect key={topic} value={topic}>
                    {t(`filters.promoteModal.topics.${topic}`)}
                  </ItemSelect>
                ))}
              </ContentSelect>
            </Select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">
              {t("filters.promoteModal.noteLabel")}
            </label>
            <Input
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder={t("filters.promoteModal.notePlaceholder")}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <PatternButton
              type="button"
              size="sm"
              variant="ghost"
              color="neutral"
              rounded="full"
              onClick={() => setPromoteTarget(null)}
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
              disabled={!ruleCode.trim()}
              icon={<Sparkles className="w-3.5 h-3.5" />}
              onClick={handlePromote}
            >
              {t("filters.promoteModal.submitBtn")}
            </PatternButton>
          </div>
        </div>
      </GlassModal>
    </div>
  );
}

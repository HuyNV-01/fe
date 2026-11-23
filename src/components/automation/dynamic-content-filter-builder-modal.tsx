/** biome-ignore-all lint/a11y/noLabelWithoutControl: <explanation> */
"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Eye, Filter, Plus, Sparkles, Trash2 } from "lucide-react";
import {
  ContentSelect,
  GlassAlert,
  GlassBadge,
  GlassIconButton,
  GlassModal,
  ItemSelect,
  PatternButton,
  Switch,
  TriggerSelect,
  TruncatedText,
} from "@/components/toolkit";
import { Input } from "@/components/ui/input";
import { Select, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAutomationOrchestrationStore } from "@/lib/stores/automation-orchestration/use-automation-orchestration-store";
import type {
  ContentFilterOperatorType,
  ContentSentimentBandType,
  IAutomationConditionGroup,
  IAutomationConditionLeaf,
  IContentMatcherRuleConfig,
  IPreviewFilterViewResult,
  ISavedFilterView,
  SavedFilterTargetScopeType,
  SavedFilterVisibilityScopeType,
} from "@/types/automation-orchestration";

const INTENT_CODES = [
  "PRICE_INQUIRY",
  "WHOLESALE_INQUIRY",
  "COMPLAINT_REFUND",
  "SHIPPING_TRACKING",
  "ORDER_CONFIRM",
  "BANK_TRANSFER_PROOF",
  "STOCK_CHECK",
] as const;

const SENTIMENT_CODES: ContentSentimentBandType[] = [
  "URGENT_ANGER",
  "NEGATIVE",
  "NEUTRAL",
  "POSITIVE",
];

const TARGET_SCOPE_OPTIONS: SavedFilterTargetScopeType[] = [
  "INBOX",
  "ORDERS",
  "CUSTOMERS",
  "AUTOMATION_LOGS",
];

const VISIBILITY_SCOPE_OPTIONS: SavedFilterVisibilityScopeType[] = [
  "PERSONAL",
  "TEAM",
  "SHOP_GLOBAL",
];

const MATCH_MODE_OPTIONS: Array<
  "CONTAINS_ANY" | "CONTAINS_ALL" | "EXACT_PHRASE"
> = ["CONTAINS_ANY", "CONTAINS_ALL", "EXACT_PHRASE"];

const FIELD_VALUES = [
  "message.text",
  "content.intents",
  "content.sentimentBand",
  "conversation.channelType",
  "conversation.activeTagIds",
  "conversation.hasPhoneCollected",
  "conversation.hasOrderCreated",
  "order.status",
  "order.totalAmount",
  "customer.tier",
] as const;

const OPERATOR_VALUES: ContentFilterOperatorType[] = [
  "CONTAINS_ANY",
  "CONTAINS_ALL",
  "NOT_CONTAINS",
  "EXACT_PHRASE",
  "STARTS_WITH",
  "REGEX_SAFE",
  "EQUALS",
  "IN_ANY",
  "NOT_IN",
  "IS_TRUE",
  "IS_FALSE",
  "GTE",
  "LTE",
];

// Client-side ReDoS guard before dispatching custom regex patterns to backend
const UNSAFE_REGEX_CLIENT_PATTERN =
  /(\([^)]*[+*?][^)]*\)[+*?]|\(\?<=|\(\?<!|\\[1-9]|\[[^\]]*\][+*]{2,})/;

interface DynamicContentFilterBuilderModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  shopId: string;
  initialScope?: SavedFilterTargetScopeType;
  editingView?: ISavedFilterView | null;
  onSaved?: (view: ISavedFilterView) => void;
}

export function DynamicContentFilterBuilderModal({
  open,
  onOpenChange,
  shopId,
  initialScope = "INBOX",
  editingView = null,
  onSaved,
}: DynamicContentFilterBuilderModalProps) {
  const t = useTranslations("AutomationOrchestration");
  const createSavedFilterView = useAutomationOrchestrationStore(
    (s) => s.createSavedFilterView,
  );
  const updateSavedFilterView = useAutomationOrchestrationStore(
    (s) => s.updateSavedFilterView,
  );
  const previewFilterView = useAutomationOrchestrationStore(
    (s) => s.previewFilterView,
  );
  const isSubmitting = useAutomationOrchestrationStore((s) => s.isSubmitting);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [targetScope, setTargetScope] =
    useState<SavedFilterTargetScopeType>(initialScope);
  const [visibilityScope, setVisibilityScope] =
    useState<SavedFilterVisibilityScopeType>("SHOP_GLOBAL");
  const [isPinnedToTabBar, setIsPinnedToTabBar] = useState(true);

  const [keywordsText, setKeywordsText] = useState("");
  const [excludeKeywordsText, setExcludeKeywordsText] = useState("");
  const [matchMode, setMatchMode] = useState<
    "CONTAINS_ANY" | "CONTAINS_ALL" | "EXACT_PHRASE"
  >("CONTAINS_ANY");
  const [accentInsensitive, setAccentInsensitive] = useState(true);
  const [safeRegexPattern, setSafeRegexPattern] = useState("");
  const [selectedIntents, setSelectedIntents] = useState<string[]>([]);
  const [selectedSentiments, setSelectedSentiments] = useState<
    ContentSentimentBandType[]
  >([]);
  const [requirePhonePattern, setRequirePhonePattern] = useState(false);
  const [requireAddressPattern, setRequireAddressPattern] = useState(false);
  const [requireImageAttachment, setRequireImageAttachment] = useState(false);
  const [requireExternalLink, setRequireExternalLink] = useState(false);
  const [requireSkuMention, setRequireSkuMention] = useState(false);

  const [logic, setLogic] = useState<"AND" | "OR">("AND");
  const [negate, setNegate] = useState(false);
  const [conditions, setConditions] = useState<IAutomationConditionLeaf[]>([
    {
      field: "message.text",
      operator: "CONTAINS_ANY",
      value: "",
      accentInsensitive: true,
    },
  ]);

  const [regexError, setRegexError] = useState<string | null>(null);
  const [previewResult, setPreviewResult] =
    useState<IPreviewFilterViewResult | null>(null);
  const [isPreviewing, setIsPreviewing] = useState(false);

  useEffect(() => {
    if (!open) return;
    setPreviewResult(null);
    setRegexError(null);

    if (editingView) {
      setName(editingView.name);
      setDescription(editingView.description || "");
      setTargetScope(editingView.targetScope);
      setVisibilityScope(editingView.visibilityScope);
      setIsPinnedToTabBar(editingView.isPinnedToTabBar);

      const matcher = editingView.contentMatcherConfigJson;
      setKeywordsText((matcher?.keywords || []).join(", "));
      setExcludeKeywordsText((matcher?.excludeKeywords || []).join(", "));
      setMatchMode(matcher?.matchMode || "CONTAINS_ANY");
      setAccentInsensitive(matcher?.accentInsensitive !== false);
      setSafeRegexPattern(matcher?.safeRegexPattern || "");
      setSelectedIntents(matcher?.requiredIntents || []);
      setSelectedSentiments(matcher?.sentimentBands || []);
      setRequirePhonePattern(Boolean(matcher?.requirePhonePattern));
      setRequireAddressPattern(Boolean(matcher?.requireAddressPattern));
      setRequireImageAttachment(Boolean(matcher?.requireImageAttachment));
      setRequireExternalLink(Boolean(matcher?.requireExternalLink));
      setRequireSkuMention(Boolean(matcher?.requireSkuMention));

      setLogic(editingView.filterAstJson?.logic || "AND");
      setNegate(Boolean(editingView.filterAstJson?.negate));
      setConditions(
        editingView.filterAstJson?.conditions?.length
          ? editingView.filterAstJson.conditions
          : [
              {
                field: "message.text",
                operator: "CONTAINS_ANY",
                value: "",
                accentInsensitive: true,
              },
            ],
      );
    } else {
      setName("");
      setDescription("");
      setTargetScope(initialScope);
      setVisibilityScope("SHOP_GLOBAL");
      setIsPinnedToTabBar(true);
      setKeywordsText("");
      setExcludeKeywordsText("");
      setMatchMode("CONTAINS_ANY");
      setAccentInsensitive(true);
      setSafeRegexPattern("");
      setSelectedIntents([]);
      setSelectedSentiments([]);
      setRequirePhonePattern(false);
      setRequireAddressPattern(false);
      setRequireImageAttachment(false);
      setRequireExternalLink(false);
      setRequireSkuMention(false);
      setLogic("AND");
      setNegate(false);
      setConditions([]);
    }
  }, [editingView, initialScope, open]);

  const validateRegexInput = (pattern: string): boolean => {
    if (!pattern.trim()) {
      setRegexError(null);
      return true;
    }
    if (pattern.length > 120) {
      setRegexError(t("filterBuilder.regexTooLongError"));
      return false;
    }
    if (UNSAFE_REGEX_CLIENT_PATTERN.test(pattern)) {
      setRegexError(t("filterBuilder.regexUnsafeError"));
      return false;
    }
    try {
      new RegExp(pattern, "i");
      setRegexError(null);
      return true;
    } catch {
      setRegexError(t("filterBuilder.regexSyntaxError"));
      return false;
    }
  };

  const buildPayloads = (): {
    filterAstJson: IAutomationConditionGroup;
    contentMatcherConfigJson: IContentMatcherRuleConfig;
  } => {
    const cleanedConditions = conditions
      .filter((c) => {
        if (c.operator === "IS_TRUE" || c.operator === "IS_FALSE") return true;
        return String(c.value ?? "").trim().length > 0;
      })
      .map((c) => {
        if (
          c.operator === "CONTAINS_ANY" ||
          c.operator === "CONTAINS_ALL" ||
          c.operator === "NOT_CONTAINS" ||
          c.operator === "IN_ANY" ||
          c.operator === "IN_ALL" ||
          c.operator === "NOT_IN"
        ) {
          const list = Array.isArray(c.value)
            ? c.value
            : String(c.value ?? "")
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean);
          return { ...c, value: list };
        }
        return c;
      });

    const filterAstJson: IAutomationConditionGroup = {
      logic,
      negate,
      conditions: cleanedConditions,
    };

    const keywords = keywordsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const excludeKeywords = excludeKeywordsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const contentMatcherConfigJson: IContentMatcherRuleConfig = {
      keywords: keywords.length > 0 ? keywords : undefined,
      excludeKeywords: excludeKeywords.length > 0 ? excludeKeywords : undefined,
      matchMode,
      accentInsensitive,
      safeRegexPattern: safeRegexPattern.trim() || null,
      requiredIntents: selectedIntents.length > 0 ? selectedIntents : undefined,
      sentimentBands:
        selectedSentiments.length > 0 ? selectedSentiments : undefined,
      requirePhonePattern,
      requireAddressPattern,
      requireImageAttachment,
      requireExternalLink,
      requireSkuMention,
    };

    return { filterAstJson, contentMatcherConfigJson };
  };

  const handlePreview = async () => {
    if (!validateRegexInput(safeRegexPattern)) return;
    setIsPreviewing(true);
    const { filterAstJson, contentMatcherConfigJson } = buildPayloads();
    const res = await previewFilterView(shopId, {
      targetScope,
      filterAstJson,
      contentMatcherConfigJson,
    });
    setPreviewResult(res);
    setIsPreviewing(false);
  };

  const handleSave = async () => {
    if (!name.trim()) return;
    if (!validateRegexInput(safeRegexPattern)) return;

    const { filterAstJson, contentMatcherConfigJson } = buildPayloads();

    const saved = editingView
      ? await updateSavedFilterView(shopId, editingView.id, {
          name: name.trim(),
          description: description.trim() || undefined,
          visibilityScope,
          isPinnedToTabBar,
          filterAstJson,
          contentMatcherConfigJson,
        })
      : await createSavedFilterView(shopId, {
          name: name.trim(),
          description: description.trim() || undefined,
          targetScope,
          visibilityScope,
          isPinnedToTabBar,
          filterAstJson,
          contentMatcherConfigJson,
        });

    if (saved) {
      onSaved?.(saved);
      onOpenChange(false);
    }
  };

  const toggleIntent = (code: string) => {
    setSelectedIntents((prev) =>
      prev.includes(code) ? prev.filter((x) => x !== code) : [...prev, code],
    );
  };

  const toggleSentiment = (code: ContentSentimentBandType) => {
    setSelectedSentiments((prev) =>
      prev.includes(code) ? prev.filter((x) => x !== code) : [...prev, code],
    );
  };

  const addConditionRow = () => {
    setConditions((prev) => [
      ...prev,
      {
        field: "message.text",
        operator: "CONTAINS_ANY",
        value: "",
        accentInsensitive: true,
      },
    ]);
  };

  const updateConditionRow = (
    idx: number,
    patch: Partial<IAutomationConditionLeaf>,
  ) => {
    setConditions((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    );
  };

  const removeConditionRow = (idx: number) => {
    setConditions((prev) => prev.filter((_, i) => i !== idx));
  };

  const booleanFlags = [
    {
      key: "requirePhonePattern",
      label: t("filterBuilder.flags.requirePhonePattern"),
      checked: requirePhonePattern,
      onChange: setRequirePhonePattern,
    },
    {
      key: "requireAddressPattern",
      label: t("filterBuilder.flags.requireAddressPattern"),
      checked: requireAddressPattern,
      onChange: setRequireAddressPattern,
    },
    {
      key: "requireImageAttachment",
      label: t("filterBuilder.flags.requireImageAttachment"),
      checked: requireImageAttachment,
      onChange: setRequireImageAttachment,
    },
    {
      key: "requireExternalLink",
      label: t("filterBuilder.flags.requireExternalLink"),
      checked: requireExternalLink,
      onChange: setRequireExternalLink,
    },
    {
      key: "requireSkuMention",
      label: t("filterBuilder.flags.requireSkuMention"),
      checked: requireSkuMention,
      onChange: setRequireSkuMention,
    },
  ];

  return (
    <GlassModal
      open={open}
      onOpenChange={onOpenChange}
      title={
        editingView
          ? t("filterBuilder.editTitle")
          : t("filterBuilder.createTitle")
      }
      description={t("filterBuilder.description")}
      size="lg"
    >
      <div className="space-y-5 max-h-[72vh] overflow-y-auto pr-1">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {t("filterBuilder.nameLabel")}
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("filterBuilder.namePlaceholder")}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {t("filterBuilder.targetScopeLabel")}
              </label>
              <Select
                value={targetScope}
                disabled={Boolean(editingView)}
                onValueChange={(v) =>
                  setTargetScope(v as SavedFilterTargetScopeType)
                }
              >
                <TriggerSelect
                  fluid
                  enableGlassAnchor
                  disabled={Boolean(editingView)}
                  className="h-9 text-xs"
                >
                  <SelectValue />
                </TriggerSelect>
                <ContentSelect>
                  {TARGET_SCOPE_OPTIONS.map((scope) => (
                    <ItemSelect key={scope} value={scope}>
                      {t(`scopes.${scope}`)}
                    </ItemSelect>
                  ))}
                </ContentSelect>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {t("filterBuilder.visibilityScopeLabel")}
              </label>
              <Select
                value={visibilityScope}
                onValueChange={(v) =>
                  setVisibilityScope(v as SavedFilterVisibilityScopeType)
                }
              >
                <TriggerSelect fluid enableGlassAnchor className="h-9 text-xs">
                  <SelectValue />
                </TriggerSelect>
                <ContentSelect>
                  {VISIBILITY_SCOPE_OPTIONS.map((vis) => (
                    <ItemSelect key={vis} value={vis}>
                      {t(`filterBuilder.visibilityScopes.${vis}`)}
                    </ItemSelect>
                  ))}
                </ContentSelect>
              </Select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
          <div className="sm:col-span-2 space-y-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {t("filterBuilder.descriptionLabel")}
            </label>
            <Textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t("filterBuilder.descriptionPlaceholder")}
            />
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100/70 dark:bg-white/5 border border-slate-200/60 dark:border-white/10">
            <TruncatedText className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              {t("filterBuilder.pinToTabBarLabel")}
            </TruncatedText>
            <Switch
              checked={isPinnedToTabBar}
              onCheckedChange={setIsPinnedToTabBar}
            />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-white/5 border border-slate-200/70 dark:border-white/10 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5 min-w-0">
              <Filter className="w-4 h-4 text-blue-600 shrink-0" />
              <TruncatedText>
                {t("filterBuilder.contentMatcherSectionTitle")}
              </TruncatedText>
            </h4>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs text-slate-500">
                {t("filterBuilder.accentInsensitiveLabel")}
              </span>
              <Switch
                checked={accentInsensitive}
                onCheckedChange={setAccentInsensitive}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {t("filterBuilder.keywordsLabel")}
              </label>
              <Input
                value={keywordsText}
                onChange={(e) => setKeywordsText(e.target.value)}
                placeholder={t("filterBuilder.keywordsPlaceholder")}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {t("filterBuilder.matchModeLabel")}
              </label>
              <Select
                value={matchMode}
                onValueChange={(v) =>
                  setMatchMode(
                    v as "CONTAINS_ANY" | "CONTAINS_ALL" | "EXACT_PHRASE",
                  )
                }
              >
                <TriggerSelect fluid enableGlassAnchor className="h-9 text-xs">
                  <SelectValue />
                </TriggerSelect>
                <ContentSelect>
                  {MATCH_MODE_OPTIONS.map((mode) => (
                    <ItemSelect key={mode} value={mode}>
                      {t(`filterBuilder.matchModes.${mode}`)}
                    </ItemSelect>
                  ))}
                </ContentSelect>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {t("filterBuilder.excludeKeywordsLabel")}
              </label>
              <Input
                value={excludeKeywordsText}
                onChange={(e) => setExcludeKeywordsText(e.target.value)}
                placeholder={t("filterBuilder.excludeKeywordsPlaceholder")}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {t("filterBuilder.safeRegexLabel")}
              </label>
              <Input
                value={safeRegexPattern}
                onChange={(e) => {
                  setSafeRegexPattern(e.target.value);
                  validateRegexInput(e.target.value);
                }}
                placeholder={t("filterBuilder.safeRegexPlaceholder")}
              />
            </div>
          </div>

          {regexError && (
            <GlassAlert
              variant="danger"
              title={t("filterBuilder.regexWarningTitle")}
              description={regexError}
            />
          )}

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {t("filterBuilder.intentsLabel")}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {INTENT_CODES.map((intentCode) => {
                const active = selectedIntents.includes(intentCode);
                return (
                  <PatternButton
                    key={intentCode}
                    type="button"
                    size="sm"
                    variant={active ? "solid" : "outline"}
                    color={active ? "info" : "neutral"}
                    rounded="full"
                    className="h-7 px-2.5 text-xs"
                    onClick={() => toggleIntent(intentCode)}
                  >
                    {t(`filterBuilder.intents.${intentCode}`)}
                  </PatternButton>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {t("filterBuilder.sentimentsLabel")}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SENTIMENT_CODES.map((sentCode) => {
                const active = selectedSentiments.includes(sentCode);
                return (
                  <PatternButton
                    key={sentCode}
                    type="button"
                    size="sm"
                    variant={active ? "solid" : "outline"}
                    color={active ? "warning" : "neutral"}
                    rounded="full"
                    className="h-7 px-2.5 text-xs"
                    onClick={() => toggleSentiment(sentCode)}
                  >
                    {t(`filterBuilder.sentiments.${sentCode}`)}
                  </PatternButton>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
            {booleanFlags.map((flag) => (
              <label
                key={flag.key}
                className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white/70 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 text-xs"
              >
                <TruncatedText>{flag.label}</TruncatedText>
                <Switch
                  checked={flag.checked}
                  onCheckedChange={flag.onChange}
                />
              </label>
            ))}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-white/5 border border-slate-200/70 dark:border-white/10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5 min-w-0">
              <Sparkles className="w-4 h-4 text-violet-600 shrink-0" />
              <TruncatedText>
                {t("filterBuilder.astSectionTitle")}
              </TruncatedText>
            </h4>
            <div className="flex items-center gap-2 flex-wrap">
              <Select
                value={logic}
                onValueChange={(v) => setLogic(v as "AND" | "OR")}
              >
                <TriggerSelect
                  enableGlassAnchor
                  size="sm"
                  className="h-8 text-xs font-semibold"
                >
                  <SelectValue />
                </TriggerSelect>
                <ContentSelect>
                  <ItemSelect value="AND">
                    {t("filterBuilder.logicAnd")}
                  </ItemSelect>
                  <ItemSelect value="OR">
                    {t("filterBuilder.logicOr")}
                  </ItemSelect>
                </ContentSelect>
              </Select>
              <label className="flex items-center gap-1.5 text-xs">
                <span>{t("filterBuilder.negateLabel")}</span>
                <Switch checked={negate} onCheckedChange={setNegate} />
              </label>
              <PatternButton
                type="button"
                size="sm"
                variant="solid"
                color="info"
                rounded="full"
                icon={<Plus className="w-3.5 h-3.5" />}
                onClick={addConditionRow}
              >
                {t("filterBuilder.addConditionBtn")}
              </PatternButton>
            </div>
          </div>

          {conditions.length === 0 ? (
            <p className="text-xs text-slate-500">
              {t("filterBuilder.emptyConditionsHint")}
            </p>
          ) : (
            <div className="space-y-2">
              {conditions.map((row, idx) => (
                <div
                  key={`${row.field}-${idx}`}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                >
                  <div className="sm:col-span-4">
                    <Select
                      value={row.field}
                      onValueChange={(v) =>
                        updateConditionRow(idx, { field: v })
                      }
                    >
                      <TriggerSelect
                        fluid
                        enableGlassAnchor
                        className="h-9 text-xs"
                      >
                        <SelectValue />
                      </TriggerSelect>
                      <ContentSelect>
                        {FIELD_VALUES.map((fieldVal) => (
                          <ItemSelect key={fieldVal} value={fieldVal}>
                            {t(`filterBuilder.fields.${fieldVal}`)}
                          </ItemSelect>
                        ))}
                      </ContentSelect>
                    </Select>
                  </div>
                  <div className="sm:col-span-3">
                    <Select
                      value={row.operator}
                      onValueChange={(v) =>
                        updateConditionRow(idx, {
                          operator: v as ContentFilterOperatorType,
                        })
                      }
                    >
                      <TriggerSelect
                        fluid
                        enableGlassAnchor
                        className="h-9 text-xs"
                      >
                        <SelectValue />
                      </TriggerSelect>
                      <ContentSelect>
                        {OPERATOR_VALUES.map((opVal) => (
                          <ItemSelect key={opVal} value={opVal}>
                            {t(`filterBuilder.operators.${opVal}`)}
                          </ItemSelect>
                        ))}
                      </ContentSelect>
                    </Select>
                  </div>
                  <Input
                    className="sm:col-span-4 h-9 text-xs"
                    disabled={
                      row.operator === "IS_TRUE" || row.operator === "IS_FALSE"
                    }
                    value={
                      Array.isArray(row.value)
                        ? row.value.join(", ")
                        : String(row.value ?? "")
                    }
                    onChange={(e) =>
                      updateConditionRow(idx, { value: e.target.value })
                    }
                    placeholder={t("filterBuilder.valuePlaceholder")}
                  />
                  <div className="sm:col-span-1 flex justify-center">
                    <GlassIconButton
                      size="sm"
                      variant="ghost"
                      color="danger"
                      tooltip={t("filterBuilder.removeConditionTooltip")}
                      icon={<Trash2 className="w-4 h-4" />}
                      onClick={() => removeConditionRow(idx)}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {previewResult && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between gap-3">
            <div className="text-xs text-emerald-800 dark:text-emerald-200">
              {t("filterBuilder.previewSummary", {
                matched: previewResult.matchedCount,
                scanned: previewResult.scannedCount,
              })}
            </div>
            <GlassBadge variant="success">
              {t("filterBuilder.previewResultBadge", {
                count: previewResult.matchedCount,
              })}
            </GlassBadge>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-200/70 dark:border-white/10">
          <PatternButton
            type="button"
            size="sm"
            variant="glass"
            color="neutral"
            rounded="full"
            isLoading={isPreviewing}
            loadingText={t("filterBuilder.previewingBtn")}
            disabled={Boolean(regexError)}
            icon={<Eye className="w-3.5 h-3.5" />}
            onClick={handlePreview}
          >
            {t("filterBuilder.previewBtn")}
          </PatternButton>

          <div className="flex items-center gap-2">
            <PatternButton
              type="button"
              size="sm"
              variant="ghost"
              color="neutral"
              rounded="full"
              onClick={() => onOpenChange(false)}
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
              disabled={!name.trim() || Boolean(regexError)}
              onClick={handleSave}
            >
              {editingView
                ? t("filterBuilder.updateBtn")
                : t("filterBuilder.saveBtn")}
            </PatternButton>
          </div>
        </div>
      </div>
    </GlassModal>
  );
}

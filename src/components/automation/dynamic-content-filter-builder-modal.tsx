/** biome-ignore-all lint/a11y/noLabelWithoutControl: <explanation> */
"use client";

import { useEffect, useState } from "react";
import { Eye, Filter, Plus, Sparkles, Trash2 } from "lucide-react";
import {
  GlassAlert,
  GlassBadge,
  GlassModal,
  PatternButton,
  Switch,
} from "@/components/toolkit";
import { Input } from "@/components/ui/input";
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

const INTENT_OPTIONS: Array<{ code: string; label: string }> = [
  { code: "PRICE_INQUIRY", label: "Hỏi giá" },
  { code: "WHOLESALE_INQUIRY", label: "Hỏi mua sỉ / CTV" },
  { code: "COMPLAINT_REFUND", label: "Khiếu nại / Hoàn tiền" },
  { code: "SHIPPING_TRACKING", label: "Hỏi vận đơn" },
  { code: "ORDER_CONFIRM", label: "Chốt đơn" },
  { code: "BANK_TRANSFER_PROOF", label: "Báo đã chuyển khoản" },
  { code: "STOCK_CHECK", label: "Kiểm tra tồn kho / size" },
];

const SENTIMENT_OPTIONS: Array<{
  code: ContentSentimentBandType;
  label: string;
}> = [
  { code: "URGENT_ANGER", label: "Bức xúc khẩn cấp" },
  { code: "NEGATIVE", label: "Tiêu cực" },
  { code: "NEUTRAL", label: "Trung tính" },
  { code: "POSITIVE", label: "Tích cực" },
];

const FIELD_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "message.text", label: "Nội dung tin nhắn" },
  { value: "content.intents", label: "Ý định phát hiện (Intent)" },
  { value: "content.sentimentBand", label: "Cảm xúc hội thoại" },
  { value: "conversation.channelType", label: "Kênh bán hàng" },
  { value: "conversation.activeTagIds", label: "Thẻ hội thoại đang gắn" },
  { value: "conversation.hasPhoneCollected", label: "Đã có SĐT" },
  { value: "conversation.hasOrderCreated", label: "Đã tạo đơn POS" },
  { value: "order.status", label: "Trạng thái đơn hàng" },
  { value: "order.totalAmount", label: "Tổng tiền đơn hàng" },
  { value: "customer.tier", label: "Hạng khách hàng CRM" },
];

const OPERATOR_OPTIONS: Array<{
  value: ContentFilterOperatorType;
  label: string;
}> = [
  { value: "CONTAINS_ANY", label: "Chứa bất kỳ từ khóa" },
  { value: "CONTAINS_ALL", label: "Chứa tất cả từ khóa" },
  { value: "NOT_CONTAINS", label: "Không chứa từ khóa" },
  { value: "EXACT_PHRASE", label: "Khớp chính xác cụm từ" },
  { value: "STARTS_WITH", label: "Bắt đầu bằng" },
  { value: "REGEX_SAFE", label: "Biểu thức Regex an toàn" },
  { value: "EQUALS", label: "Bằng (=)" },
  { value: "IN_ANY", label: "Thuộc danh sách (Bất kỳ)" },
  { value: "NOT_IN", label: "Không thuộc danh sách" },
  { value: "IS_TRUE", label: "Đúng (True)" },
  { value: "IS_FALSE", label: "Sai (False)" },
  { value: "GTE", label: "Lớn hơn hoặc bằng (>=)" },
  { value: "LTE", label: "Nhỏ hơn hoặc bằng (<=)" },
];

// Kiểm tra nhanh Regex chống ReDoS ngay trên trình duyệt trước khi gửi lên Backend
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
      setRegexError("Biểu thức Regex tối đa 120 ký tự để chống quá tải ReDoS.");
      return false;
    }
    if (UNSAFE_REGEX_CLIENT_PATTERN.test(pattern)) {
      setRegexError(
        "Regex chứa nhóm lặp lồng nhau không an toàn (nguy cơ ReDoS).",
      );
      return false;
    }
    try {
      new RegExp(pattern, "i");
      setRegexError(null);
      return true;
    } catch {
      setRegexError("Cú pháp Regex không hợp lệ.");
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

  return (
    <GlassModal
      open={open}
      onOpenChange={onOpenChange}
      title={
        editingView
          ? "Chỉnh sửa Bộ lọc Nội dung Tùy biến"
          : "Tạo Bộ lọc Nội dung & Chế độ xem Tùy biến (F15.9)"
      }
      description="Tự cấu hình tiêu chí lọc từ khóa tiếng Việt không dấu, Regex an toàn, ý định AI, cảm xúc và điều kiện đa chiều AND/OR/NOT."
      size="lg"
    >
      <div className="space-y-5 max-h-[72vh] overflow-y-auto pr-1">
        {/* Thông tin chung */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Tên bộ lọc *
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="VD: Khách hỏi sỉ chưa có đơn POS"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Phạm vi lọc
              </label>
              <select
                value={targetScope}
                disabled={Boolean(editingView)}
                onChange={(e) =>
                  setTargetScope(e.target.value as SavedFilterTargetScopeType)
                }
                className="w-full h-9 rounded-lg border border-slate-200 dark:border-white/15 bg-white/80 dark:bg-slate-900/70 px-2.5 text-sm"
              >
                <option value="INBOX">Hội thoại (Inbox)</option>
                <option value="ORDERS">Đơn hàng (POS/OMS)</option>
                <option value="CUSTOMERS">Khách hàng (CRM)</option>
                <option value="AUTOMATION_LOGS">Nhật ký tự động</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Quyền hiển thị
              </label>
              <select
                value={visibilityScope}
                onChange={(e) =>
                  setVisibilityScope(
                    e.target.value as SavedFilterVisibilityScopeType,
                  )
                }
                className="w-full h-9 rounded-lg border border-slate-200 dark:border-white/15 bg-white/80 dark:bg-slate-900/70 px-2.5 text-sm"
              >
                <option value="PERSONAL">Cá nhân</option>
                <option value="TEAM">Theo nhóm Sale</option>
                <option value="SHOP_GLOBAL">Toàn cửa hàng</option>
              </select>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
          <div className="sm:col-span-2 space-y-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Mô tả nghiệp vụ
            </label>
            <Textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ghi chú mục đích sử dụng của chế độ xem này cho đội vận hành..."
            />
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100/70 dark:bg-white/5 border border-slate-200/60 dark:border-white/10">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Ghim lên thanh Tab
            </span>
            <Switch
              checked={isPinnedToTabBar}
              onCheckedChange={setIsPinnedToTabBar}
            />
          </div>
        </div>

        {/* Khối tiêu chí lọc nội dung nâng cao */}
        <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-white/5 border border-slate-200/70 dark:border-white/10 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Filter className="w-4 h-4 text-blue-600" />
              Tiêu chí lọc nội dung hội thoại
            </h4>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Bỏ dấu tiếng Việt</span>
              <Switch
                checked={accentInsensitive}
                onCheckedChange={setAccentInsensitive}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Từ khóa bao gồm (phân cách bằng dấu phẩy)
              </label>
              <Input
                value={keywordsText}
                onChange={(e) => setKeywordsText(e.target.value)}
                placeholder="VD: gia si, lay si, ctv, nhap hang"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Chế độ khớp
              </label>
              <select
                value={matchMode}
                onChange={(e) =>
                  setMatchMode(
                    e.target.value as
                      | "CONTAINS_ANY"
                      | "CONTAINS_ALL"
                      | "EXACT_PHRASE",
                  )
                }
                className="w-full h-9 rounded-lg border border-slate-200 dark:border-white/15 bg-white/80 dark:bg-slate-900/70 px-2.5 text-sm"
              >
                <option value="CONTAINS_ANY">Chứa bất kỳ từ nào</option>
                <option value="CONTAINS_ALL">Chứa đồng thời tất cả</option>
                <option value="EXACT_PHRASE">Khớp chính xác cụm từ</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Từ khóa loại trừ (NOT)
              </label>
              <Input
                value={excludeKeywordsText}
                onChange={(e) => setExcludeKeywordsText(e.target.value)}
                placeholder="VD: spam, quang cao, tuyen dung"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Biểu thức Regex an toàn (tối đa 120 ký tự)
              </label>
              <Input
                value={safeRegexPattern}
                onChange={(e) => {
                  setSafeRegexPattern(e.target.value);
                  validateRegexInput(e.target.value);
                }}
                placeholder="VD: ^(A|B)[0-9]{2,4}$"
              />
            </div>
          </div>

          {regexError && (
            <GlassAlert
              variant="danger"
              title="Cảnh báo Regex không an toàn"
              description={regexError}
            />
          )}

          {/* Intent & Sentiment */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Ý định khách hàng (Intent)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {INTENT_OPTIONS.map((item) => {
                const active = selectedIntents.includes(item.code);
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => toggleIntent(item.code)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                      active
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white/70 dark:bg-white/5 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/15"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Mức cảm xúc (Sentiment)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SENTIMENT_OPTIONS.map((item) => {
                const active = selectedSentiments.includes(item.code);
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => toggleSentiment(item.code)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                      active
                        ? "bg-amber-600 text-white border-amber-600"
                        : "bg-white/70 dark:bg-white/5 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/15"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
            {[
              {
                label: "Có chứa SĐT",
                checked: requirePhonePattern,
                onChange: setRequirePhonePattern,
              },
              {
                label: "Có chứa địa chỉ",
                checked: requireAddressPattern,
                onChange: setRequireAddressPattern,
              },
              {
                label: "Có ảnh đính kèm",
                checked: requireImageAttachment,
                onChange: setRequireImageAttachment,
              },
              {
                label: "Có đường dẫn ngoài",
                checked: requireExternalLink,
                onChange: setRequireExternalLink,
              },
              {
                label: "Có nhắc mã SKU",
                checked: requireSkuMention,
                onChange: setRequireSkuMention,
              },
            ].map((flag) => (
              <label
                key={flag.label}
                className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white/70 dark:bg-white/5 border border-slate-200/60 dark:border-white/10 text-xs"
              >
                <span>{flag.label}</span>
                <Switch
                  checked={flag.checked}
                  onCheckedChange={flag.onChange}
                />
              </label>
            ))}
          </div>
        </div>

        {/* Cây điều kiện AST AND/OR/NOT */}
        <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-white/5 border border-slate-200/70 dark:border-white/10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-violet-600" />
              Biểu thức điều kiện nâng cao (AST)
            </h4>
            <div className="flex items-center gap-2">
              <select
                value={logic}
                onChange={(e) => setLogic(e.target.value as "AND" | "OR")}
                className="h-8 rounded-lg border border-slate-200 dark:border-white/15 bg-white/80 dark:bg-slate-900/70 px-2 text-xs font-semibold"
              >
                <option value="AND">Thỏa mãn TẤT CẢ (AND)</option>
                <option value="OR">Thỏa mãn BẤT KỲ (OR)</option>
              </select>
              <label className="flex items-center gap-1.5 text-xs">
                <span>Phủ định (NOT)</span>
                <Switch checked={negate} onCheckedChange={setNegate} />
              </label>
              <button
                type="button"
                onClick={addConditionRow}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700"
              >
                <Plus className="w-3.5 h-3.5" />
                Thêm điều kiện
              </button>
            </div>
          </div>

          {conditions.length === 0 ? (
            <p className="text-xs text-slate-500">
              Chưa có dòng điều kiện AST bổ sung (bộ lọc sẽ dùng các tiêu chí
              nội dung ở trên).
            </p>
          ) : (
            <div className="space-y-2">
              {conditions.map((row, idx) => (
                <div
                  key={`${row.field}-${idx}`}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                >
                  <select
                    value={row.field}
                    onChange={(e) =>
                      updateConditionRow(idx, { field: e.target.value })
                    }
                    className="sm:col-span-4 h-9 rounded-lg border border-slate-200 dark:border-white/15 bg-white/80 dark:bg-slate-900/70 px-2 text-xs"
                  >
                    {FIELD_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={row.operator}
                    onChange={(e) =>
                      updateConditionRow(idx, {
                        operator: e.target.value as ContentFilterOperatorType,
                      })
                    }
                    className="sm:col-span-3 h-9 rounded-lg border border-slate-200 dark:border-white/15 bg-white/80 dark:bg-slate-900/70 px-2 text-xs"
                  >
                    {OPERATOR_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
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
                    placeholder="Giá trị so sánh..."
                  />
                  <button
                    type="button"
                    onClick={() => removeConditionRow(idx)}
                    className="sm:col-span-1 h-9 flex items-center justify-center rounded-lg text-rose-500 hover:bg-rose-500/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Kết quả xem trước */}
        {previewResult && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between gap-3">
            <div className="text-xs text-emerald-800 dark:text-emerald-200">
              Khớp <strong>{previewResult.matchedCount}</strong> /{" "}
              {previewResult.scannedCount} bản ghi gần nhất của cửa hàng.
            </div>
            <GlassBadge variant="success">
              {previewResult.matchedCount} kết quả
            </GlassBadge>
          </div>
        )}

        {/* Thanh hành động */}
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-200/70 dark:border-white/10">
          <button
            type="button"
            onClick={handlePreview}
            disabled={isPreviewing || Boolean(regexError)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-800 dark:text-white"
          >
            <Eye className="w-4 h-4" />
            {isPreviewing ? "Đang quét thử..." : "Xem trước số kết quả"}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10"
            >
              Hủy
            </button>
            <PatternButton
              type="button"
              disabled={!name.trim() || Boolean(regexError) || isSubmitting}
              onClick={handleSave}
            >
              {editingView ? "Cập nhật bộ lọc" : "Lưu bộ lọc"}
            </PatternButton>
          </div>
        </div>
      </div>
    </GlassModal>
  );
}

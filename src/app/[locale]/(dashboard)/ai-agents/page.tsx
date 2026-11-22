"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  Activity,
  BookOpen,
  Bot,
  KeyRound,
  Plus,
  Route,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import {
  ContentSelect,
  GlassAlert,
  GlassBadge,
  GlassEmptyState,
  GlassModal,
  GlassSectionHeader,
  GlassSurfaceCard,
  GlassTabs,
  ItemSelect,
  LiquidGlassInput,
  PatternButton,
  Switch,
  TriggerSelect,
} from "@/components/toolkit";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import config from "@/config";
import { Link } from "@/i18n/navigation";
import { usePermissionStore } from "@/lib/stores/iam/use-permission-store";
import { useBotAutomationStore } from "@/lib/stores/bot-automation/use-bot-automation-store";
import { useAutomationOrchestrationStore } from "@/lib/stores/automation-orchestration/use-automation-orchestration-store";
import type {
  AiAgentTransportType,
  AiSandboxToolName,
} from "@/types/ai-agent-bridge";

const ALL_SANDBOX_TOOLS: AiSandboxToolName[] = [
  "searchCatalogSku",
  "checkRealtimeWarehouseStock",
  "recommendSizeByHeightWeight",
  "lookupCustomerTrustScore",
  "calculateShippingFeeQuote",
  "preparePosDraftCart",
  "assignConversationTag",
  "lookupOrderTrackingStatus",
];

const SANDBOX_TOOL_DESCRIPTIONS: Record<AiSandboxToolName, string> = {
  searchCatalogSku:
    "Tìm kiếm sản phẩm, biến thể màu/size và giá bán (ẩn giá vốn)",
  checkRealtimeWarehouseStock: "Kiểm tra tồn kho khả dụng theo từng chi nhánh",
  recommendSizeByHeightWeight:
    "Tư vấn size dựa theo chiều cao & cân nặng khách hàng",
  lookupCustomerTrustScore:
    "Tra cứu điểm tín nhiệm giao hàng & cảnh báo bom hàng",
  calculateShippingFeeQuote:
    "Ước tính phí vận chuyển 3PL (GHN, GHTK, ViettelPost)",
  preparePosDraftCart: "Tạo giỏ hàng / đơn nháp POS trực tiếp trong hội thoại",
  assignConversationTag: "Tự động gắn Thẻ hội thoại theo ngữ cảnh tư vấn",
  lookupOrderTrackingStatus:
    "Tra cứu hành trình vận đơn và trạng thái giao hàng OMS",
};

type AiPageTab =
  | "CONNECTIONS"
  | "KNOWLEDGE_RAG"
  | "ROUTING_POLICIES"
  | "SANDBOX_TOOLS"
  | "TELEMETRY_TRACES";

export default function AiAgentsPage() {
  const t = useTranslations("AiAgentBridge");
  const activeShopId = usePermissionStore((s) => s.activeShopId);

  const aiConnections = useBotAutomationStore((s) => s.aiConnections);
  const knowledgeDocs = useBotAutomationStore((s) => s.knowledgeDocs);
  const lastRevealedAgentKey = useBotAutomationStore(
    (s) => s.lastRevealedAgentKey,
  );
  const isSubmitting = useBotAutomationStore((s) => s.isSubmitting);
  const fetchAiWorkspace = useBotAutomationStore((s) => s.fetchAiWorkspace);
  const saveAiConnection = useBotAutomationStore((s) => s.saveAiConnection);
  const rotateAgentKey = useBotAutomationStore((s) => s.rotateAgentKey);
  const saveKnowledgeDoc = useBotAutomationStore((s) => s.saveKnowledgeDoc);

  const governanceConfig = useAutomationOrchestrationStore(
    (s) => s.governanceConfig,
  );
  const aiTraces = useAutomationOrchestrationStore((s) => s.traces);
  const fetchGovernance = useAutomationOrchestrationStore(
    (s) => s.fetchGovernance,
  );
  const fetchTraces = useAutomationOrchestrationStore((s) => s.fetchTraces);

  const [activeTab, setActiveTab] = useState<AiPageTab>("CONNECTIONS");
  const [connModalOpen, setConnModalOpen] = useState(false);
  const [docModalOpen, setDocModalOpen] = useState(false);

  const [name, setName] = useState(() => t("defaults.connectionName"));
  const [transportType, setTransportType] =
    useState<AiAgentTransportType>("REVERSE_WS");
  const [endpointUrl, setEndpointUrl] = useState("");
  const [modelName, setModelName] = useState("qwen2.5:14b-instruct");
  const [confidenceThreshold, setConfidenceThreshold] = useState("0.88");
  const [selectedTools, setSelectedTools] =
    useState<AiSandboxToolName[]>(ALL_SANDBOX_TOOLS);
  const [isDefaultForShop, setIsDefaultForShop] = useState(true);

  const [docTitle, setDocTitle] = useState("");
  const [docCategory, setDocCategory] = useState("POLICY");
  const [docContent, setDocContent] = useState("");

  useEffect(() => {
    if (!activeShopId) return;
    fetchAiWorkspace(activeShopId);
    fetchGovernance(activeShopId);
    fetchTraces(activeShopId, { sourceType: "AI_AGENT", page: 1, limit: 30 });
  }, [activeShopId, fetchAiWorkspace, fetchGovernance, fetchTraces]);

  const toggleTool = (tool: AiSandboxToolName) => {
    setSelectedTools((prev) =>
      prev.includes(tool)
        ? prev.filter((item) => item !== tool)
        : [...prev, tool],
    );
  };

  const handleSaveConnection = async () => {
    if (!activeShopId || !name.trim()) return;
    await saveAiConnection(activeShopId, {
      name,
      transportType,
      endpointUrl: endpointUrl || undefined,
      modelName,
      allowedToolsJson: selectedTools,
      confidenceThreshold: Number(confidenceThreshold || 0.88),
      isDefaultForShop,
    });
    setConnModalOpen(false);
  };

  const handleSaveDoc = async () => {
    if (!activeShopId || !docTitle.trim() || !docContent.trim()) return;
    await saveKnowledgeDoc(activeShopId, {
      title: docTitle,
      category: docCategory,
      contentMarkdown: docContent,
      isActive: true,
    });
    setDocTitle("");
    setDocContent("");
    setDocModalOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-5">
      <GlassSectionHeader
        icon={<Bot className="h-5 w-5" />}
        title={t("title")}
        subtitle={t("subtitle")}
        actions={
          activeTab === "KNOWLEDGE_RAG" ? (
            <PatternButton
              type="button"
              variant="solid"
              color="primary"
              size="sm"
              rounded="full"
              onClick={() => setDocModalOpen(true)}
            >
              <Plus className="h-4 w-4 mr-1" />
              {t("addKnowledgeDoc")}
            </PatternButton>
          ) : (
            <PatternButton
              type="button"
              variant="solid"
              color="primary"
              size="sm"
              rounded="full"
              onClick={() => setConnModalOpen(true)}
            >
              <Plus className="h-4 w-4 mr-1" />
              {t("addConnection")}
            </PatternButton>
          )
        }
      />

      {lastRevealedAgentKey && (
        <GlassAlert
          variant="success"
          title={t("revealedKeyTitle")}
          description={t("revealedKeyDesc", { key: lastRevealedAgentKey })}
          dismissible
        />
      )}

      <GlassTabs
        value={activeTab}
        onValueChange={setActiveTab}
        items={[
          {
            key: "CONNECTIONS",
            label: t("tabs.connections"),
            icon: <ShieldCheck className="h-4 w-4" />,
            badge: aiConnections.length,
          },
          {
            key: "KNOWLEDGE_RAG",
            label: t("tabs.knowledgeRag"),
            icon: <BookOpen className="h-4 w-4" />,
            badge: knowledgeDocs.length,
          },
          {
            key: "ROUTING_POLICIES",
            label: "Định tuyến & Tag-Gate",
            icon: <Route className="h-4 w-4" />,
          },
          {
            key: "SANDBOX_TOOLS",
            label: "8 Công cụ Sandbox",
            icon: <Wrench className="h-4 w-4" />,
            badge: ALL_SANDBOX_TOOLS.length,
          },
          {
            key: "TELEMETRY_TRACES",
            label: "Hiệu suất & Nhật ký",
            icon: <Activity className="h-4 w-4" />,
            badge: aiTraces.length,
          },
        ]}
      />

      {activeTab === "CONNECTIONS" &&
        (aiConnections.length === 0 ? (
          <GlassSurfaceCard>
            <GlassEmptyState
              icon={<Bot className="h-7 w-7" />}
              title={t("emptyConnectionsTitle")}
              description={t("emptyConnectionsDesc")}
            />
          </GlassSurfaceCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {aiConnections.map((conn) => (
              <GlassSurfaceCard
                key={conn.id}
                header={
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold truncate">
                        {conn.name}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        {conn.transportType} • {conn.modelName}
                      </p>
                    </div>
                    <GlassBadge
                      variant={
                        conn.status === "ONLINE" ? "success" : "secondary"
                      }
                      dot
                      pulse={conn.status === "ONLINE"}
                    >
                      {conn.status}
                    </GlassBadge>
                  </div>
                }
                footer={
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-muted-foreground">
                      {t("connectionFooterMeta", {
                        prefix: conn.agentKeyPrefix,
                        percent: Math.round(
                          Number(conn.confidenceThreshold) * 100,
                        ),
                      })}
                    </span>
                    <PatternButton
                      type="button"
                      variant="outline"
                      size="sm"
                      rounded="full"
                      onClick={() =>
                        activeShopId && rotateAgentKey(activeShopId, conn.id)
                      }
                    >
                      <KeyRound className="h-3.5 w-3.5 mr-1" />
                      {t("rotateKey")}
                    </PatternButton>
                  </div>
                }
              >
                <div className="flex flex-wrap gap-1.5">
                  {conn.allowedToolsJson.map((tool) => (
                    <GlassBadge key={tool} variant="info" size="sm">
                      {tool}
                    </GlassBadge>
                  ))}
                </div>
              </GlassSurfaceCard>
            ))}
          </div>
        ))}

      {activeTab === "KNOWLEDGE_RAG" &&
        (knowledgeDocs.length === 0 ? (
          <GlassSurfaceCard>
            <GlassEmptyState
              icon={<BookOpen className="h-7 w-7" />}
              title={t("emptyDocsTitle")}
              description={t("emptyDocsDesc")}
            />
          </GlassSurfaceCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {knowledgeDocs.map((doc) => (
              <GlassSurfaceCard
                key={doc.id}
                header={
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold truncate">{doc.title}</h3>
                    <GlassBadge variant="primary" size="sm">
                      {doc.category}
                    </GlassBadge>
                  </div>
                }
              >
                <p className="text-xs text-muted-foreground line-clamp-3 whitespace-pre-wrap">
                  {doc.contentMarkdown}
                </p>
              </GlassSurfaceCard>
            ))}
          </div>
        ))}

      {activeTab === "ROUTING_POLICIES" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <GlassSurfaceCard className="p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Trọng tài Human-Override & Tag-Gate AI
            </h3>
            <p className="text-xs text-muted-foreground">
              Mọi yêu cầu AI Autopilot đều đi qua lớp phân xử 3 tầng của
              AutomationArbitrationService trước khi gửi phản hồi ra kênh bán.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="p-3 rounded-xl bg-slate-100/70 dark:bg-white/5">
                <div className="text-[11px] text-muted-foreground">
                  Cửa sổ Human-Override
                </div>
                <div className="text-lg font-bold">
                  {governanceConfig?.humanOverrideCooldownMinutes ?? 30} phút
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-100/70 dark:bg-white/5">
                <div className="text-[11px] text-muted-foreground">
                  Thẻ chặn AI Autopilot
                </div>
                <div className="text-lg font-bold">
                  {governanceConfig?.pauseAiTagIds?.length ?? 0} thẻ
                </div>
              </div>
            </div>
            <Link
              href={config.routes.private.automationGovernance}
              className="inline-block text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline pt-1"
            >
              Chỉnh sửa cấu hình phân xử & Tag-Gate →
            </Link>
          </GlassSurfaceCard>

          <GlassSurfaceCard className="p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Phạm vi định tuyến theo Agent ({aiConnections.length})
            </h3>
            {aiConnections.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                Chưa có kết nối AI Agent nào để cấu hình định tuyến.
              </p>
            ) : (
              <div className="space-y-2">
                {aiConnections.map((conn) => (
                  <div
                    key={conn.id}
                    className="p-3 rounded-xl bg-slate-100/70 dark:bg-white/5 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold truncate">{conn.name}</div>
                      <div className="text-muted-foreground">
                        Ngưỡng tin cậy Autopilot:{" "}
                        {Math.round(Number(conn.confidenceThreshold) * 100)}%
                      </div>
                    </div>
                    <GlassBadge
                      variant={conn.isDefaultForShop ? "primary" : "secondary"}
                    >
                      {conn.isDefaultForShop ? "Mặc định" : "Phụ trợ"}
                    </GlassBadge>
                  </div>
                ))}
              </div>
            )}
          </GlassSurfaceCard>
        </div>
      )}

      {activeTab === "SANDBOX_TOOLS" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {ALL_SANDBOX_TOOLS.map((tool) => {
            const enabledCount = aiConnections.filter((c) =>
              c.allowedToolsJson.includes(tool),
            ).length;
            return (
              <GlassSurfaceCard key={tool} className="p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                    {tool}
                  </span>
                  <GlassBadge
                    variant={enabledCount > 0 ? "success" : "secondary"}
                  >
                    {enabledCount} Agent được phép gọi
                  </GlassBadge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {SANDBOX_TOOL_DESCRIPTIONS[tool]}
                </p>
              </GlassSurfaceCard>
            );
          })}
        </div>
      )}

      {activeTab === "TELEMETRY_TRACES" && (
        <GlassSurfaceCard className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Nhật ký thực thi & chặn xung đột của Local AI Agent
            </h3>
            <Link
              href={config.routes.private.automationTraces}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Mở trình tra cứu toàn bộ →
            </Link>
          </div>
          {aiTraces.length === 0 ? (
            <p className="text-xs text-muted-foreground py-6 text-center">
              Chưa có lượt thực thi AI Agent nào trong bảng truy vết.
            </p>
          ) : (
            <div className="divide-y divide-slate-200/60 dark:divide-white/10">
              {aiTraces.map((trace) => (
                <div
                  key={trace.id}
                  className="py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-semibold truncate">
                      {trace.sourceName}
                    </div>
                    <div className="text-muted-foreground truncate">
                      {trace.triggerTopic} • {trace.correlationId} •{" "}
                      {trace.durationMs}ms
                    </div>
                  </div>
                  <GlassBadge
                    variant={
                      trace.decisionStatus === "EXECUTED"
                        ? "success"
                        : "warning"
                    }
                  >
                    {trace.decisionStatus}
                  </GlassBadge>
                </div>
              ))}
            </div>
          )}
        </GlassSurfaceCard>
      )}

      <GlassModal
        open={connModalOpen}
        onOpenChange={setConnModalOpen}
        title={t("modal.connectionTitle")}
        size="lg"
        footer={
          <>
            <PatternButton
              type="button"
              variant="ghost"
              size="sm"
              rounded="full"
              onClick={() => setConnModalOpen(false)}
            >
              {t("cancel")}
            </PatternButton>
            <PatternButton
              type="button"
              variant="solid"
              color="primary"
              size="sm"
              rounded="full"
              isLoading={isSubmitting}
              onClick={handleSaveConnection}
            >
              {t("save")}
            </PatternButton>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <LiquidGlassInput className="w-full h-10 overflow-hidden p-0">
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("fields.connectionName")}
                className="h-full w-full bg-transparent! border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-3"
              />
            </LiquidGlassInput>
            <Select
              value={transportType}
              onValueChange={(v) => setTransportType(v as AiAgentTransportType)}
            >
              <TriggerSelect placeholder={t("fields.transportType")} />
              <ContentSelect>
                <ItemSelect value="REVERSE_WS">
                  Reverse WebSocket (/agent-bridge)
                </ItemSelect>
                <ItemSelect value="LOCAL_HTTP">Local HTTP Endpoint</ItemSelect>
                <ItemSelect value="MCP">
                  Model Context Protocol (MCP)
                </ItemSelect>
              </ContentSelect>
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <LiquidGlassInput className="w-full h-10 overflow-hidden p-0">
              <Input
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                placeholder={t("fields.modelName")}
                className="h-full w-full bg-transparent! border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-3"
              />
            </LiquidGlassInput>
            <LiquidGlassInput className="w-full h-10 overflow-hidden p-0">
              <Input
                type="number"
                step="0.01"
                min="0.5"
                max="0.99"
                value={confidenceThreshold}
                onChange={(e) => setConfidenceThreshold(e.target.value)}
                placeholder={t("fields.confidenceThreshold")}
                className="h-full w-full bg-transparent! border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-3"
              />
            </LiquidGlassInput>
          </div>

          {transportType !== "REVERSE_WS" && (
            <LiquidGlassInput className="w-full h-10 overflow-hidden p-0">
              <Input
                value={endpointUrl}
                onChange={(e) => setEndpointUrl(e.target.value)}
                placeholder="http://127.0.0.1:11434/api/chat"
                className="h-full w-full bg-transparent! border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-3"
              />
            </LiquidGlassInput>
          )}

          <div className="space-y-2">
            <p className="text-xs font-semibold">{t("fields.sandboxTools")}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {ALL_SANDBOX_TOOLS.map((tool) => (
                <div
                  key={tool}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border/50 px-3 py-2"
                >
                  <span className="text-xs font-medium truncate">{tool}</span>
                  <Switch
                    checked={selectedTools.includes(tool)}
                    onCheckedChange={() => toggleTool(tool)}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-border/50 px-3 py-2">
            <span className="text-xs font-medium">{t("fields.isDefault")}</span>
            <Switch
              checked={isDefaultForShop}
              onCheckedChange={setIsDefaultForShop}
            />
          </div>
        </div>
      </GlassModal>

      <GlassModal
        open={docModalOpen}
        onOpenChange={setDocModalOpen}
        title={t("modal.docTitle")}
        size="lg"
        footer={
          <>
            <PatternButton
              type="button"
              variant="ghost"
              size="sm"
              rounded="full"
              onClick={() => setDocModalOpen(false)}
            >
              {t("cancel")}
            </PatternButton>
            <PatternButton
              type="button"
              variant="solid"
              color="primary"
              size="sm"
              rounded="full"
              isLoading={isSubmitting}
              onClick={handleSaveDoc}
            >
              {t("save")}
            </PatternButton>
          </>
        }
      >
        <div className="space-y-3">
          <LiquidGlassInput className="w-full h-10 overflow-hidden p-0">
            <Input
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              placeholder={t("fields.docTitle")}
              className="h-full w-full bg-transparent! border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-3"
            />
          </LiquidGlassInput>
          <Select value={docCategory} onValueChange={setDocCategory}>
            <TriggerSelect placeholder={t("fields.docCategory")} />
            <ContentSelect>
              <ItemSelect value="POLICY">
                {t("docCategories.policy")}
              </ItemSelect>
              <ItemSelect value="SIZE_CHART">
                {t("docCategories.sizeChart")}
              </ItemSelect>
              <ItemSelect value="PROMOTION">
                {t("docCategories.promotion")}
              </ItemSelect>
              <ItemSelect value="FAQ">{t("docCategories.faq")}</ItemSelect>
            </ContentSelect>
          </Select>
          <Textarea
            rows={7}
            value={docContent}
            onChange={(e) => setDocContent(e.target.value)}
            placeholder={t("fields.docContent")}
          />
        </div>
      </GlassModal>
    </div>
  );
}

export type AiAgentTransportType = "REVERSE_WS" | "LOCAL_HTTP" | "MCP";
export type AiAgentConnectionStatus =
  | "ONLINE"
  | "OFFLINE"
  | "DEGRADED"
  | "DISABLED";
export type AiHandlingModeType = "HUMAN_ONLY" | "COPILOT" | "AUTOPILOT";

export type AiSandboxToolName =
  | "searchCatalogSku"
  | "checkRealtimeWarehouseStock"
  | "recommendSizeByHeightWeight"
  | "lookupCustomerTrustScore"
  | "calculateShippingFeeQuote"
  | "preparePosDraftCart"
  | "assignConversationTag"
  | "lookupOrderTrackingStatus";

export interface IAiAgentConnection {
  id: string;
  shopId: string;
  name: string;
  transportType: AiAgentTransportType;
  endpointUrl: string | null;
  agentKeyPrefix: string;
  modelName: string;
  systemPrompt: string | null;
  allowedToolsJson: AiSandboxToolName[];
  confidenceThreshold: number;
  isDefaultForShop: boolean;
  status: AiAgentConnectionStatus;
  lastHeartbeatAt: string | null;
  telemetryJson: {
    lastPingLatencyMs: number | null;
    activeSocketId: string | null;
    totalDraftsGenerated: number;
    totalAutopilotRepliesSent: number;
    totalToolCallsExecuted: number;
    lastErrorMessage: string | null;
  } | null;
}

export interface IAiKnowledgeDocument {
  id: string;
  shopId: string;
  title: string;
  category: string;
  contentMarkdown: string;
  keywordsJson: string[] | null;
  chunkCount: number;
  isActive: boolean;
  updatedAt: string;
}

export interface IAiCopilotDraftPayload {
  conversationId: string;
  draftText: string;
  confidence: number;
  threshold: number;
  escalatedToHuman: boolean;
  usedTools: string[];
  citedKnowledgeTitles: string[];
  generatedAt: string;
}

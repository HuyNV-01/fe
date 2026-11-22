import apiClient from "@/lib/http/axios-client";
import type {
  AiAgentTransportType,
  AiHandlingModeType,
  AiSandboxToolName,
} from "@/types/ai-agent-bridge";
import type {
  BotFlowTriggerType,
  IBotFlowEdge,
  IBotFlowNode,
  IBotSequenceStep,
} from "@/types/bot-automation";
import type { ILivestreamSyntaxRule } from "@/types/livestream";

// --- Local AI Agent Bridge (/agent-bridge) ---
export const listAiConnectionsApi = (shopId: string) =>
  apiClient.get(`/ai-agent-bridge/${shopId}/connections`);

export const upsertAiConnectionApi = (
  shopId: string,
  body: {
    connectionId?: string;
    name: string;
    transportType: AiAgentTransportType;
    endpointUrl?: string;
    modelName: string;
    systemPrompt?: string;
    allowedToolsJson: AiSandboxToolName[];
    confidenceThreshold: number;
    isDefaultForShop?: boolean;
  },
) => apiClient.post(`/ai-agent-bridge/${shopId}/connections`, body);

export const rotateAiAgentKeyApi = (shopId: string, connectionId: string) =>
  apiClient.post(
    `/ai-agent-bridge/${shopId}/connections/${connectionId}/rotate-key`,
  );

export const listAiKnowledgeDocsApi = (shopId: string) =>
  apiClient.get(`/ai-agent-bridge/${shopId}/knowledge-docs`);

export const upsertAiKnowledgeDocApi = (
  shopId: string,
  body: {
    documentId?: string;
    title: string;
    category: string;
    contentMarkdown: string;
    keywordsJson?: string[];
    isActive?: boolean;
  },
) => apiClient.post(`/ai-agent-bridge/${shopId}/knowledge-docs`, body);

export const updateConversationAiModeApi = (
  shopId: string,
  conversationId: string,
  aiHandlingMode: AiHandlingModeType,
) =>
  apiClient.patch(
    `/ai-agent-bridge/${shopId}/conversations/${conversationId}/mode`,
    {
      aiHandlingMode,
    },
  );

// --- Botcake Visual DAG Flow, 24h Sequence & Broadcast ---
export const listBotFlowsApi = (shopId: string) =>
  apiClient.get(`/bot-automation/${shopId}/flows`);

export const upsertBotFlowApi = (
  shopId: string,
  body: {
    flowId?: string;
    name: string;
    description?: string;
    triggerType: BotFlowTriggerType;
    targetChannelIdsJson?: string[];
    targetPostIdsJson?: string[];
    nodesJson: IBotFlowNode[];
    edgesJson: IBotFlowEdge[];
    isSequenceTemplate?: boolean;
    sequenceStepsJson?: IBotSequenceStep[];
    goalCancelTagIdsJson?: string[];
    isActive?: boolean;
  },
) => apiClient.post(`/bot-automation/${shopId}/flows`, body);

export const listSequenceSubscriptionsApi = (shopId: string, status?: string) =>
  apiClient.get(`/bot-automation/${shopId}/sequences/subscriptions`, {
    params: status ? { status } : undefined,
  });

export const cancelSequenceSubscriptionApi = (
  shopId: string,
  subscriptionId: string,
) =>
  apiClient.post(
    `/bot-automation/${shopId}/sequences/subscriptions/${subscriptionId}/cancel`,
  );

export const dispatchZnsFallbackApi = (
  shopId: string,
  body: {
    conversationId: string;
    messageText: string;
    zaloZnsTemplateId?: string;
    znsTemplateData?: Record<string, string | number>;
  },
) => apiClient.post(`/bot-automation/${shopId}/zns-fallback/dispatch`, body);

export const listBroadcastCampaignsApi = (shopId: string) =>
  apiClient.get(`/bot-automation/${shopId}/broadcasts`);

export const createBroadcastCampaignApi = (
  shopId: string,
  body: {
    name: string;
    channelIntegrationId: string;
    targetRfmSegmentsJson?: string[];
    targetTagIdsJson?: string[];
    messageSpintax: string;
    fallbackZnsTemplateId?: string;
    allowZaloZnsFallback?: boolean;
    rateLimitPerMinute: number;
    circuitBreakerErrorThreshold?: number;
  },
) => apiClient.post(`/bot-automation/${shopId}/broadcasts`, body);

export const launchBroadcastCampaignApi = (
  shopId: string,
  campaignId: string,
) =>
  apiClient.post(`/bot-automation/${shopId}/broadcasts/${campaignId}/launch`);

export const pauseBroadcastCampaignApi = (shopId: string, campaignId: string) =>
  apiClient.post(`/bot-automation/${shopId}/broadcasts/${campaignId}/pause`);

// --- Livestream Console ---
export const listLivestreamSessionsApi = (shopId: string) =>
  apiClient.get(`/livestream/${shopId}/sessions`);

export const createLivestreamSessionApi = (
  shopId: string,
  body: {
    channelIntegrationId: string;
    externalLiveVideoId: string;
    title: string;
    defaultWarehouseId: string;
    autoHidePhoneComments?: boolean;
    autoPrintK80OnSyntaxMatch?: boolean;
    pinnedSyntaxRulesJson?: ILivestreamSyntaxRule[];
  },
) => apiClient.post(`/livestream/${shopId}/sessions`, body);

export const updateLivestreamSyntaxRulesApi = (
  shopId: string,
  sessionId: string,
  body: {
    pinnedSyntaxRulesJson: ILivestreamSyntaxRule[];
    autoHidePhoneComments?: boolean;
    autoPrintK80OnSyntaxMatch?: boolean;
    status?: "SCHEDULED" | "LIVE" | "PAUSED" | "ENDED";
  },
) =>
  apiClient.patch(
    `/livestream/${shopId}/sessions/${sessionId}/syntax-rules`,
    body,
  );

export const listLivestreamCartsApi = (shopId: string, sessionId: string) =>
  apiClient.get(`/livestream/${shopId}/sessions/${sessionId}/carts`);

export const ingestLivestreamCommentApi = (
  shopId: string,
  sessionId: string,
  body: {
    commentId: string;
    externalUserId: string;
    customerName: string;
    commentText: string;
    hasSharedLivestream?: boolean;
  },
) =>
  apiClient.post(
    `/livestream/${shopId}/sessions/${sessionId}/comments/ingest`,
    body,
  );

export const spinLivestreamLuckyWheelApi = (
  shopId: string,
  sessionId: string,
  body: {
    keywordFilter: string;
    requireSharedLivestream?: boolean;
    giftVariantId?: string;
    giftName: string;
    eligibleCandidates: Array<{
      externalUserId: string;
      customerName: string;
      commentText: string;
      hasSharedLivestream?: boolean;
    }>;
  },
) =>
  apiClient.post(
    `/livestream/${shopId}/sessions/${sessionId}/lucky-wheel/spin`,
    body,
  );

export const convertLiveCartToOrderApi = (
  shopId: string,
  cartId: string,
  body: { note?: string; shippingFeeAmount?: number },
) =>
  apiClient.post(`/livestream/${shopId}/carts/${cartId}/convert-order`, body);

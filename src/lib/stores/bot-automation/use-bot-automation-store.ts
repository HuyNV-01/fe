import { toast } from "sonner";
import { tStore } from "@/i18n/translate-store";
import { createPersistedStore } from "../create-persisted-store";
import {
  cancelSequenceSubscriptionApi,
  convertLiveCartToOrderApi,
  createBroadcastCampaignApi,
  createLivestreamSessionApi,
  ingestLivestreamCommentApi,
  launchBroadcastCampaignApi,
  listAiConnectionsApi,
  listAiKnowledgeDocsApi,
  listBotFlowsApi,
  listBroadcastCampaignsApi,
  listLivestreamCartsApi,
  listLivestreamSessionsApi,
  listSequenceSubscriptionsApi,
  pauseBroadcastCampaignApi,
  rotateAiAgentKeyApi,
  spinLivestreamLuckyWheelApi,
  upsertAiConnectionApi,
  upsertAiKnowledgeDocApi,
  upsertBotFlowApi,
  updateLivestreamSyntaxRulesApi,
} from "./api";
import type {
  IAiAgentConnection,
  IAiCopilotDraftPayload,
  IAiKnowledgeDocument,
} from "@/types/ai-agent-bridge";
import type {
  IBotBroadcastCampaign,
  IBotFlowGraph,
  IBotSequenceSubscription,
} from "@/types/bot-automation";
import type {
  ILivestreamSession,
  ILivestreamSessionCart,
} from "@/types/livestream";
import { printThermalLabelHtml } from "@/utils/hooks/use-hardware-barcode-scanner";

export interface BotAutomationState {
  aiConnections: IAiAgentConnection[];
  knowledgeDocs: IAiKnowledgeDocument[];
  lastRevealedAgentKey: string | null;
  copilotDraftByConversation: Record<string, IAiCopilotDraftPayload>;

  botFlows: IBotFlowGraph[];
  sequenceSubscriptions: IBotSequenceSubscription[];
  broadcastCampaigns: IBotBroadcastCampaign[];

  livestreamSessions: ILivestreamSession[];
  activeLivestreamCarts: ILivestreamSessionCart[];
  liveCommentsFeed: Array<{
    commentId: string;
    externalUserId: string;
    customerName: string;
    commentText: string;
    hiddenPhoneQueued: boolean;
    matchedSyntaxCode: string | null;
    receivedAt: string;
  }>;

  isLoading: boolean;
  isSubmitting: boolean;

  fetchAiWorkspace: (shopId: string) => Promise<void>;
  saveAiConnection: (
    shopId: string,
    body: Parameters<typeof upsertAiConnectionApi>[1],
  ) => Promise<void>;
  rotateAgentKey: (shopId: string, connectionId: string) => Promise<void>;
  saveKnowledgeDoc: (
    shopId: string,
    body: Parameters<typeof upsertAiKnowledgeDocApi>[1],
  ) => Promise<void>;
  setCopilotDraft: (payload: IAiCopilotDraftPayload) => void;
  clearCopilotDraft: (conversationId: string) => void;

  fetchBotFlows: (shopId: string) => Promise<void>;
  saveBotFlow: (
    shopId: string,
    body: Parameters<typeof upsertBotFlowApi>[1],
  ) => Promise<void>;
  fetchSequences: (shopId: string, status?: string) => Promise<void>;
  cancelSequence: (shopId: string, subscriptionId: string) => Promise<void>;
  fetchBroadcasts: (shopId: string) => Promise<void>;
  createBroadcast: (
    shopId: string,
    body: Parameters<typeof createBroadcastCampaignApi>[1],
  ) => Promise<void>;
  launchBroadcast: (shopId: string, campaignId: string) => Promise<void>;
  pauseBroadcast: (shopId: string, campaignId: string) => Promise<void>;

  fetchLivestreamSessions: (shopId: string) => Promise<void>;
  createLivestreamSession: (
    shopId: string,
    body: Parameters<typeof createLivestreamSessionApi>[1],
  ) => Promise<void>;
  updateLivestreamSyntax: (
    shopId: string,
    sessionId: string,
    body: Parameters<typeof updateLivestreamSyntaxRulesApi>[2],
  ) => Promise<void>;
  fetchLivestreamCarts: (shopId: string, sessionId: string) => Promise<void>;
  ingestLiveComment: (
    shopId: string,
    sessionId: string,
    body: Parameters<typeof ingestLivestreamCommentApi>[2],
  ) => Promise<void>;
  spinLuckyWheel: (
    shopId: string,
    sessionId: string,
    body: Parameters<typeof spinLivestreamLuckyWheelApi>[2],
  ) => Promise<{
    winner: { customerName: string; commentText: string };
    giftName: string;
  } | null>;
  convertLiveCart: (
    shopId: string,
    cartId: string,
    sessionId: string,
  ) => Promise<void>;
  appendLiveCommentEvent: (
    event: BotAutomationState["liveCommentsFeed"][number],
  ) => void;
}

export const useBotAutomationStore = createPersistedStore<BotAutomationState>(
  (set, get) => ({
    aiConnections: [],
    knowledgeDocs: [],
    lastRevealedAgentKey: null,
    copilotDraftByConversation: {},
    botFlows: [],
    sequenceSubscriptions: [],
    broadcastCampaigns: [],
    livestreamSessions: [],
    activeLivestreamCarts: [],
    liveCommentsFeed: [],
    isLoading: false,
    isSubmitting: false,

    fetchAiWorkspace: async (shopId) => {
      set((s) => {
        s.isLoading = true;
      });
      try {
        const [connRes, docRes] = await Promise.all([
          listAiConnectionsApi(shopId),
          listAiKnowledgeDocsApi(shopId),
        ]);
        set((s) => {
          s.aiConnections = connRes.data?.data ?? [];
          s.knowledgeDocs = docRes.data?.data ?? [];
        });
      } finally {
        set((s) => {
          s.isLoading = false;
        });
      }
    },

    saveAiConnection: async (shopId, body) => {
      set((s) => {
        s.isSubmitting = true;
      });
      try {
        const res = await upsertAiConnectionApi(shopId, body);
        const plainKey = res.data?.data?.plainAgentKeyOnce ?? null;
        set((s) => {
          s.lastRevealedAgentKey = plainKey;
        });
        await get().fetchAiWorkspace(shopId);
        toast.success(tStore("AiAgentBridge.toasts.connectionSaved"));
      } finally {
        set((s) => {
          s.isSubmitting = false;
        });
      }
    },

    rotateAgentKey: async (shopId, connectionId) => {
      set((s) => {
        s.isSubmitting = true;
      });
      try {
        const res = await rotateAiAgentKeyApi(shopId, connectionId);
        set((s) => {
          s.lastRevealedAgentKey = res.data?.data?.plainAgentKeyOnce ?? null;
        });
        await get().fetchAiWorkspace(shopId);
        toast.success(tStore("AiAgentBridge.toasts.keyRotated"));
      } finally {
        set((s) => {
          s.isSubmitting = false;
        });
      }
    },

    saveKnowledgeDoc: async (shopId, body) => {
      set((s) => {
        s.isSubmitting = true;
      });
      try {
        await upsertAiKnowledgeDocApi(shopId, body);
        await get().fetchAiWorkspace(shopId);
        toast.success(tStore("AiAgentBridge.toasts.knowledgeSaved"));
      } finally {
        set((s) => {
          s.isSubmitting = false;
        });
      }
    },

    setCopilotDraft: (payload) => {
      set((s) => {
        s.copilotDraftByConversation[payload.conversationId] = payload;
      });
    },

    clearCopilotDraft: (conversationId) => {
      set((s) => {
        delete s.copilotDraftByConversation[conversationId];
      });
    },

    fetchBotFlows: async (shopId) => {
      set((s) => {
        s.isLoading = true;
      });
      try {
        const res = await listBotFlowsApi(shopId);
        set((s) => {
          s.botFlows = res.data?.data ?? [];
        });
      } finally {
        set((s) => {
          s.isLoading = false;
        });
      }
    },

    saveBotFlow: async (shopId, body) => {
      set((s) => {
        s.isSubmitting = true;
      });
      try {
        await upsertBotFlowApi(shopId, body);
        await get().fetchBotFlows(shopId);
        toast.success(tStore("BotAutomation.toasts.flowSaved"));
      } finally {
        set((s) => {
          s.isSubmitting = false;
        });
      }
    },

    fetchSequences: async (shopId, status) => {
      const res = await listSequenceSubscriptionsApi(shopId, status);
      set((s) => {
        s.sequenceSubscriptions = res.data?.data ?? [];
      });
    },

    cancelSequence: async (shopId, subscriptionId) => {
      await cancelSequenceSubscriptionApi(shopId, subscriptionId);
      await get().fetchSequences(shopId);
      toast.success(tStore("BotAutomation.toasts.sequenceCancelled"));
    },

    fetchBroadcasts: async (shopId) => {
      const res = await listBroadcastCampaignsApi(shopId);
      set((s) => {
        s.broadcastCampaigns = res.data?.data ?? [];
      });
    },

    createBroadcast: async (shopId, body) => {
      set((s) => {
        s.isSubmitting = true;
      });
      try {
        await createBroadcastCampaignApi(shopId, body);
        await get().fetchBroadcasts(shopId);
        toast.success(tStore("BotAutomation.toasts.broadcastCreated"));
      } finally {
        set((s) => {
          s.isSubmitting = false;
        });
      }
    },

    launchBroadcast: async (shopId, campaignId) => {
      await launchBroadcastCampaignApi(shopId, campaignId);
      await get().fetchBroadcasts(shopId);
      toast.success(tStore("BotAutomation.toasts.broadcastLaunched"));
    },

    pauseBroadcast: async (shopId, campaignId) => {
      await pauseBroadcastCampaignApi(shopId, campaignId);
      await get().fetchBroadcasts(shopId);
      toast.info(tStore("BotAutomation.toasts.broadcastPaused"));
    },

    fetchLivestreamSessions: async (shopId) => {
      const res = await listLivestreamSessionsApi(shopId);
      set((s) => {
        s.livestreamSessions = res.data?.data ?? [];
      });
    },

    createLivestreamSession: async (shopId, body) => {
      set((s) => {
        s.isSubmitting = true;
      });
      try {
        await createLivestreamSessionApi(shopId, body);
        await get().fetchLivestreamSessions(shopId);
        toast.success(tStore("LivestreamConsole.toasts.sessionCreated"));
      } finally {
        set((s) => {
          s.isSubmitting = false;
        });
      }
    },

    updateLivestreamSyntax: async (shopId, sessionId, body) => {
      await updateLivestreamSyntaxRulesApi(shopId, sessionId, body);
      await get().fetchLivestreamSessions(shopId);
      toast.success(tStore("LivestreamConsole.toasts.syntaxUpdated"));
    },

    fetchLivestreamCarts: async (shopId, sessionId) => {
      const res = await listLivestreamCartsApi(shopId, sessionId);
      set((s) => {
        s.activeLivestreamCarts = res.data?.data ?? [];
      });
    },

    ingestLiveComment: async (shopId, sessionId, body) => {
      const res = await ingestLivestreamCommentApi(shopId, sessionId, body);
      const data = res.data?.data;
      if (data?.thermalK80Html) {
        printThermalLabelHtml(data.thermalK80Html);
      }
      await Promise.all([
        get().fetchLivestreamSessions(shopId),
        get().fetchLivestreamCarts(shopId, sessionId),
      ]);
    },

    spinLuckyWheel: async (shopId, sessionId, body) => {
      const res = await spinLivestreamLuckyWheelApi(shopId, sessionId, body);
      await get().fetchLivestreamCarts(shopId, sessionId);
      return res.data?.data ?? null;
    },

    convertLiveCart: async (shopId, cartId, sessionId) => {
      await convertLiveCartToOrderApi(shopId, cartId, { shippingFeeAmount: 0 });
      await get().fetchLivestreamCarts(shopId, sessionId);
      toast.success(tStore("LivestreamConsole.toasts.cartConverted"));
    },

    appendLiveCommentEvent: (event) => {
      set((s) => {
        s.liveCommentsFeed = [event, ...s.liveCommentsFeed].slice(0, 100);
      });
    },
  }),
  "bot-automation-storage",
  {
    partialize: () =>
      ({}) as BotAutomationState & {
        _hasHydrated: boolean;
        setHasHydrated: (s: boolean) => void;
      },
  },
);

export type BotFlowTriggerType =
  | "KEYWORD_MESSAGE"
  | "POST_COMMENT"
  | "LIVESTREAM_COMMENT"
  | "CTWA_AD_CLICK"
  | "ZALO_OA_FOLLOW"
  | "ORDER_STATUS_CHANGED";

export type BotFlowNodeType =
  | "TRIGGER"
  | "COMMENT_ACTION"
  | "SEND_MESSAGE"
  | "COLLECT_INPUT"
  | "CONDITION_BRANCH"
  | "DELAY_TIMER"
  | "TAG_AND_CRM_ACTION"
  | "POS_CART_ACTION"
  | "HANDOFF";

export interface IBotFlowNode {
  id: string;
  type: BotFlowNodeType;
  label: string;
  position: { x: number; y: number };
  config: Record<string, unknown>;
}

export interface IBotFlowEdge {
  id: string;
  sourceNodeId: string;
  targetNodeId: string;
  sourceHandle?: "DEFAULT" | "TRUE" | "FALSE";
  label?: string;
}

export interface IBotSequenceStep {
  stepIndex: number;
  delayMinutesFromPrevious: number;
  messageSpintax: string;
  fallbackZaloZnsTemplateId?: string | null;
  includeDraftCartSummary?: boolean;
}

export interface IBotFlowGraph {
  id: string;
  shopId: string;
  name: string;
  description: string | null;
  triggerType: BotFlowTriggerType;
  targetChannelIdsJson: string[] | null;
  targetPostIdsJson: string[] | null;
  nodesJson: IBotFlowNode[];
  edgesJson: IBotFlowEdge[];
  isSequenceTemplate: boolean;
  sequenceStepsJson: IBotSequenceStep[] | null;
  goalCancelTagIdsJson: string[] | null;
  totalTriggeredCount: number;
  totalGoalConvertedCount: number;
  isActive: boolean;
  updatedAt: string;
}

export interface IBotSequenceSubscription {
  id: string;
  shopId: string;
  flowId: string;
  conversationId: string;
  customerId: string | null;
  currentStepIndex: number;
  totalSteps: number;
  nextExecutionAt: string | null;
  status:
    | "ACTIVE"
    | "COMPLETED"
    | "CANCELLED_ON_ORDER_GOAL"
    | "CANCELLED_ON_TAG_GOAL"
    | "CANCELLED_ON_CUSTOMER_REPLY"
    | "CANCELLED_MANUAL";
  cancelledReason: string | null;
  completedOrCancelledAt: string | null;
}

export interface IBotBroadcastCampaign {
  id: string;
  shopId: string;
  name: string;
  channelIntegrationId: string;
  targetRfmSegmentsJson: string[] | null;
  targetTagIdsJson: string[] | null;
  messageSpintax: string;
  fallbackZnsTemplateId: string | null;
  allowZaloZnsFallback: boolean;
  rateLimitPerMinute: number;
  circuitBreakerErrorThreshold: number;
  status:
    | "DRAFT"
    | "SCHEDULED"
    | "RUNNING"
    | "PAUSED_MANUAL"
    | "PAUSED_CIRCUIT_BREAKER"
    | "COMPLETED"
    | "CANCELLED";
  totalAudienceCount: number;
  sentSuccessCount: number;
  sentViaZnsCount: number;
  failedOrBlockedCount: number;
  circuitBreakerTrippedReason: string | null;
  createdAt: string;
}

import type { AiHandlingModeType } from "./ai-agent-bridge";

export type AutomationDomainGroupType =
  | "INBOX_TAG"
  | "BOT_FLOW"
  | "AI_AGENT"
  | "POS_ORDER_STATUS"
  | "CRM_LOYALTY"
  | "CONTENT_MODERATION";

export type AutomationTraceSourceType =
  | "RULE"
  | "TAG_WORKFLOW"
  | "BOT_DAG"
  | "BOT_SEQUENCE"
  | "AI_AGENT"
  | "CONTENT_FILTER";

export type AutomationDecisionStatusType =
  | "EXECUTED"
  | "PARTIAL_FAILED"
  | "SKIPPED_COOLDOWN"
  | "BLOCKED_HUMAN_OVERRIDE"
  | "BLOCKED_TAG_GATE"
  | "ABORTED_LOOP_DETECTED"
  | "FAILED";

export type SavedFilterTargetScopeType =
  | "INBOX"
  | "ORDERS"
  | "CUSTOMERS"
  | "AUTOMATION_LOGS";

export type SavedFilterVisibilityScopeType =
  | "PERSONAL"
  | "TEAM"
  | "SHOP_GLOBAL";

export type ContentSentimentBandType =
  | "POSITIVE"
  | "NEUTRAL"
  | "NEGATIVE"
  | "URGENT_ANGER";

export type ContentFilterOperatorType =
  | "CONTAINS_ANY"
  | "CONTAINS_ALL"
  | "NOT_CONTAINS"
  | "EXACT_PHRASE"
  | "STARTS_WITH"
  | "REGEX_SAFE"
  | "IS_TRUE"
  | "IS_FALSE"
  | "IN_ANY"
  | "IN_ALL"
  | "NOT_IN"
  | "EQUALS"
  | "GTE"
  | "LTE";

export type DomainEventTopicType =
  | "chat.message.inbound"
  | "chat.message.outbound_human"
  | "ner.phone.extracted"
  | "ner.address.extracted"
  | "tag.assigned"
  | "tag.removed"
  | "tag.workflow.send_quick_reply"
  | "tag.workflow.add_internal_note"
  | "tag.workflow.mutate_related_tags"
  | "custom.tag_event.dispatched"
  | "bot.comment_action.execute"
  | "bot.send_message.execute"
  | "bot.collect_input.prompt"
  | "bot.pos_cart.add_item"
  | "bot.handoff.execute"
  | "ai.autopilot.send_reply"
  | "ai.pos_draft_cart.prepared"
  | "ai.handoff.to_human"
  | "pos.draft.created"
  | "pos.order.created"
  | "pos.vietqr.paid"
  | "oms.order.status_changed"
  | "carrier.delivery.failed"
  | "oms.cod_batch.reconciled";

export type ExtendedTagWorkflowActionType =
  | "SEND_QUICK_REPLY"
  | "ASSIGN_AGENT_OR_TEAM"
  | "SET_SNOOZE"
  | "UPDATE_CUSTOMER_TIER"
  | "ADD_LOYALTY_POINTS"
  | "ADD_INTERNAL_NOTE"
  | "AUTO_ADD_OR_REMOVE_TAGS"
  | "CALL_WEBHOOK"
  | "TRIGGER_CUSTOM_EVENT"
  | "EMIT_SOCKET_ALERT"
  | "TRIGGER_BOT_FLOW"
  | "ENROLL_BOT_SEQUENCE"
  | "CANCEL_BOT_SEQUENCE"
  | "SET_AI_AGENT_MODE"
  | "DISPATCH_AI_AGENT_TASK"
  | "SYNC_ORDER_TAG_AND_STATUS"
  | "SEND_ZALO_ZNS_FALLBACK";

export interface IAutomationActionItem {
  id: string;
  actionType: ExtendedTagWorkflowActionType;
  isEnabled: boolean;
  delaySeconds?: number;
  quickReplyTemplateId?: string;
  targetAgentUserId?: string;
  targetTeamCode?: string;
  snoozeMinutes?: number;
  snoozeNote?: string;
  customerTier?: "NEW" | "SILVER" | "GOLD" | "VIP" | "BLACKLIST";
  loyaltyPointsDelta?: number;
  internalNoteText?: string;
  addTagIds?: string[];
  removeTagIds?: string[];
  webhookUrl?: string;
  webhookSecret?: string;
  customEventKey?: string;
  customEventPayload?: Record<string, unknown>;
  alertMessage?: string;
  targetFlowId?: string;
  startNodeId?: string;
  targetSequenceFlowId?: string;
  cancelSequenceReason?: string;
  aiHandlingMode?: AiHandlingModeType;
  targetAiAgentConnectionId?: string;
  aiTaskPrompt?: string;
  orderTagLabels?: string[];
  targetOrderStatus?: string;
  znsTemplateId?: string;
  znsTemplateParams?: Record<string, string | number>;
}

export interface IAutomationRuleTriggerFilter {
  channelIds?: string[];
  interactionTypes?: Array<"INBOX" | "COMMENT" | "LIVESTREAM" | "MARKETPLACE">;
  tagIds?: string[];
  fromOrderStatuses?: string[];
  toOrderStatuses?: string[];
  keywords?: string[];
  minOrderAmount?: number | null;
  customerTiers?: string[];
  onlyWhenCustomerHasPhone?: boolean;
}

export interface IAutomationConditionLeaf {
  field: string;
  operator: ContentFilterOperatorType;
  value?: string | number | boolean | string[];
  accentInsensitive?: boolean;
}

export interface IAutomationConditionGroup {
  logic: "AND" | "OR";
  negate?: boolean;
  conditions: IAutomationConditionLeaf[];
  groups?: IAutomationConditionGroup[];
}

export interface IAutomationRule {
  id: string;
  shopId: string;
  code: string;
  name: string;
  description: string | null;
  domainGroup: AutomationDomainGroupType;
  triggerTopic: DomainEventTopicType;
  triggerFilterJson: IAutomationRuleTriggerFilter | null;
  conditionsJson: IAutomationConditionGroup | null;
  actionsJson: IAutomationActionItem[];
  priority: number;
  cooldownSeconds: number;
  bypassHumanOverride: boolean;
  sourceFilterViewId: string | null;
  executionCount: number;
  lastExecutedAt: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface IAutomationTraceActionResult {
  actionId: string;
  actionType: string;
  status: "EXECUTED" | "SKIPPED" | "FAILED";
  detail?: string;
}

export interface IAutomationExecutionTrace {
  id: string;
  createdAt: string;
  shopId: string;
  correlationId: string;
  triggerTopic: string;
  sourceType: AutomationTraceSourceType;
  sourceId: string;
  sourceName: string;
  conversationId: string | null;
  orderId: string | null;
  customerId: string | null;
  decisionStatus: AutomationDecisionStatusType;
  recursionDepth: number;
  durationMs: number;
  inputSnapshotJson: Record<string, unknown> | null;
  actionResultsJson: IAutomationTraceActionResult[] | null;
  errorMessage: string | null;
}

export interface IOrderStatusTagMappingRule {
  addTagIds?: string[];
  removeTagIds?: string[];
  orderTagLabels?: string[];
  triggerBotFlowId?: string | null;
  zaloZnsTemplateId?: string | null;
  isEnabled?: boolean;
}

export interface IShopAutomationGovernanceConfig {
  humanOverrideCooldownMinutes: number;
  maxAutomationRecursionDepth: number;
  pauseBotTagIds: string[];
  pauseAiTagIds: string[];
  orderStatusToTagMappingJson: Record<string, IOrderStatusTagMappingRule>;
  updatedAt?: string;
}

export interface IAutomationOverviewStats {
  totalRules: number;
  activeRules: number;
  totalSavedFilterViews: number;
  onlineAiAgents: number;
  totalAiAgents: number;
  tracesLast24h: {
    total: number;
    executed: number;
    blockedHumanOverride: number;
    blockedTagGate: number;
    abortedLoop: number;
    failed: number;
  };
  governanceConfig: IShopAutomationGovernanceConfig;
}

export interface IContentMatcherRuleConfig {
  keywords?: string[];
  excludeKeywords?: string[];
  matchMode?: "CONTAINS_ANY" | "CONTAINS_ALL" | "EXACT_PHRASE";
  accentInsensitive?: boolean;
  safeRegexPattern?: string | null;
  messageScope?: "LAST_MESSAGE_ONLY" | "LAST_5_MESSAGES" | "ANY_MESSAGE";
  directionScope?: "INBOUND_ONLY" | "COMMENT_ONLY" | "ALL";
  requiredIntents?: string[];
  sentimentBands?: ContentSentimentBandType[];
  requireImageAttachment?: boolean;
  requireExternalLink?: boolean;
  requirePhonePattern?: boolean;
  requireAddressPattern?: boolean;
  requireSkuMention?: boolean;
  minMessageLength?: number | null;
  maxMessageLength?: number | null;
}

export interface ISavedFilterView {
  id: string;
  shopId: string;
  name: string;
  description: string | null;
  targetScope: SavedFilterTargetScopeType;
  visibilityScope: SavedFilterVisibilityScopeType;
  ownerUserId: string;
  targetTeamCode: string | null;
  iconName: string;
  colorOklch: string;
  isPinnedToTabBar: boolean;
  sortOrder: number;
  filterAstJson: IAutomationConditionGroup;
  contentMatcherConfigJson: IContentMatcherRuleConfig | null;
  linkedAutomationRuleId: string | null;
  usageCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface IHumanOverrideState {
  active: boolean;
  remainingSeconds: number;
  actorUserId: string | null;
  activatedAt: string | null;
}

export interface IDryRunAutomationRuleResult {
  ruleId: string;
  ruleName: string;
  wouldTrigger: boolean;
  arbitrationDecision: AutomationDecisionStatusType;
  arbitrationReason?: string;
  matchedTriggerFilter: boolean;
  matchedConditions: boolean;
  plannedActions: Array<{ actionId: string; actionType: string }>;
}

export interface IPreviewFilterViewResult {
  scannedCount: number;
  matchedCount: number;
  sampleIds: string[];
}

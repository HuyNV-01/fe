import apiClient from "@/lib/http/axios-client";
import type {
  AutomationDecisionStatusType,
  AutomationDomainGroupType,
  AutomationTraceSourceType,
  DomainEventTopicType,
  IAutomationActionItem,
  IAutomationConditionGroup,
  IAutomationRuleTriggerFilter,
  IContentMatcherRuleConfig,
  IOrderStatusTagMappingRule,
  SavedFilterTargetScopeType,
  SavedFilterVisibilityScopeType,
} from "@/types/automation-orchestration";

export const getAutomationOverviewApi = (shopId: string) =>
  apiClient.get(`/automation-orchestration/${shopId}/overview`);

export const listAutomationRulesApi = (
  shopId: string,
  domainGroup?: AutomationDomainGroupType,
) =>
  apiClient.get(`/automation-orchestration/${shopId}/rules`, {
    params: domainGroup ? { domainGroup } : undefined,
  });

export const createAutomationRuleApi = (
  shopId: string,
  body: {
    code: string;
    name: string;
    description?: string;
    domainGroup: AutomationDomainGroupType;
    triggerTopic: DomainEventTopicType;
    triggerFilterJson?: IAutomationRuleTriggerFilter;
    conditionsJson?: IAutomationConditionGroup;
    actionsJson: IAutomationActionItem[];
    priority?: number;
    cooldownSeconds?: number;
    bypassHumanOverride?: boolean;
    isActive?: boolean;
  },
) => apiClient.post(`/automation-orchestration/${shopId}/rules`, body);

export const updateAutomationRuleApi = (
  shopId: string,
  ruleId: string,
  body: {
    name?: string;
    description?: string;
    domainGroup?: AutomationDomainGroupType;
    triggerTopic?: DomainEventTopicType;
    triggerFilterJson?: IAutomationRuleTriggerFilter | null;
    conditionsJson?: IAutomationConditionGroup | null;
    actionsJson?: IAutomationActionItem[];
    priority?: number;
    cooldownSeconds?: number;
    bypassHumanOverride?: boolean;
    isActive?: boolean;
  },
) =>
  apiClient.patch(`/automation-orchestration/${shopId}/rules/${ruleId}`, body);

export const deleteAutomationRuleApi = (shopId: string, ruleId: string) =>
  apiClient.delete(`/automation-orchestration/${shopId}/rules/${ruleId}`);

export const dryRunAutomationRuleApi = (
  shopId: string,
  ruleId: string,
  body: {
    conversationId?: string;
    sampleMessageText?: string;
    sampleOrderStatus?: string;
  },
) =>
  apiClient.post(
    `/automation-orchestration/${shopId}/rules/${ruleId}/dry-run`,
    body,
  );

export const getAutomationGovernanceApi = (shopId: string) =>
  apiClient.get(`/automation-orchestration/${shopId}/governance`);

export const updateAutomationGovernanceApi = (
  shopId: string,
  body: {
    humanOverrideCooldownMinutes?: number;
    maxAutomationRecursionDepth?: number;
    pauseBotTagIds?: string[];
    pauseAiTagIds?: string[];
    orderStatusToTagMappingJson?: Record<string, IOrderStatusTagMappingRule>;
  },
) => apiClient.put(`/automation-orchestration/${shopId}/governance`, body);

export const getOrderStatusTagMapApi = (shopId: string) =>
  apiClient.get(`/automation-orchestration/${shopId}/order-status-tag-map`);

export const getConversationHumanOverrideApi = (
  shopId: string,
  conversationId: string,
) =>
  apiClient.get(
    `/automation-orchestration/${shopId}/conversations/${conversationId}/human-override`,
  );

export const releaseConversationHumanOverrideApi = (
  shopId: string,
  conversationId: string,
) =>
  apiClient.post(
    `/automation-orchestration/${shopId}/conversations/${conversationId}/release-human-override`,
  );

export const listAutomationTracesApi = (
  shopId: string,
  params?: {
    sourceType?: AutomationTraceSourceType;
    decisionStatus?: AutomationDecisionStatusType;
    correlationId?: string;
    conversationId?: string;
    orderId?: string;
    page?: number;
    limit?: number;
  },
) => apiClient.get(`/automation-orchestration/${shopId}/traces`, { params });

export const replayAutomationTraceApi = (shopId: string, traceId: string) =>
  apiClient.post(
    `/automation-orchestration/${shopId}/traces/${traceId}/replay`,
  );

export const listSavedFilterViewsApi = (
  shopId: string,
  targetScope?: SavedFilterTargetScopeType,
) =>
  apiClient.get(`/automation-orchestration/${shopId}/filter-views`, {
    params: targetScope ? { targetScope } : undefined,
  });

export const createSavedFilterViewApi = (
  shopId: string,
  body: {
    name: string;
    description?: string;
    targetScope: SavedFilterTargetScopeType;
    visibilityScope: SavedFilterVisibilityScopeType;
    targetTeamCode?: string;
    iconName?: string;
    colorOklch?: string;
    isPinnedToTabBar?: boolean;
    sortOrder?: number;
    filterAstJson: IAutomationConditionGroup;
    contentMatcherConfigJson?: IContentMatcherRuleConfig;
  },
) => apiClient.post(`/automation-orchestration/${shopId}/filter-views`, body);

export const updateSavedFilterViewApi = (
  shopId: string,
  viewId: string,
  body: {
    name?: string;
    description?: string;
    visibilityScope?: SavedFilterVisibilityScopeType;
    targetTeamCode?: string | null;
    iconName?: string;
    colorOklch?: string;
    isPinnedToTabBar?: boolean;
    sortOrder?: number;
    filterAstJson?: IAutomationConditionGroup;
    contentMatcherConfigJson?: IContentMatcherRuleConfig | null;
    isActive?: boolean;
  },
) =>
  apiClient.patch(
    `/automation-orchestration/${shopId}/filter-views/${viewId}`,
    body,
  );

export const deleteSavedFilterViewApi = (shopId: string, viewId: string) =>
  apiClient.delete(
    `/automation-orchestration/${shopId}/filter-views/${viewId}`,
  );

export const previewSavedFilterViewApi = (
  shopId: string,
  body: {
    targetScope: SavedFilterTargetScopeType;
    filterAstJson: IAutomationConditionGroup;
    contentMatcherConfigJson?: IContentMatcherRuleConfig;
  },
) =>
  apiClient.post(
    `/automation-orchestration/${shopId}/filter-views/preview`,
    body,
  );

export const promoteFilterViewToRuleApi = (
  shopId: string,
  viewId: string,
  body: {
    code: string;
    name?: string;
    triggerTopic: DomainEventTopicType;
    actionsJson: IAutomationActionItem[];
  },
) =>
  apiClient.post(
    `/automation-orchestration/${shopId}/filter-views/${viewId}/promote-to-rule`,
    body,
  );

import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { showErrorToast, showSuccessToast } from "@/utils/toast";
import type {
  AutomationDecisionStatusType,
  AutomationDomainGroupType,
  AutomationTraceSourceType,
  DomainEventTopicType,
  IAutomationActionItem,
  IAutomationConditionGroup,
  IAutomationExecutionTrace,
  IAutomationOverviewStats,
  IAutomationRule,
  IAutomationRuleTriggerFilter,
  IContentMatcherRuleConfig,
  IDryRunAutomationRuleResult,
  IHumanOverrideState,
  IOrderStatusTagMappingRule,
  IPreviewFilterViewResult,
  ISavedFilterView,
  IShopAutomationGovernanceConfig,
  SavedFilterTargetScopeType,
  SavedFilterVisibilityScopeType,
} from "@/types/automation-orchestration";
import {
  createAutomationRuleApi,
  createSavedFilterViewApi,
  deleteAutomationRuleApi,
  deleteSavedFilterViewApi,
  dryRunAutomationRuleApi,
  getAutomationGovernanceApi,
  getAutomationOverviewApi,
  getConversationHumanOverrideApi,
  listAutomationRulesApi,
  listAutomationTracesApi,
  listSavedFilterViewsApi,
  previewSavedFilterViewApi,
  promoteFilterViewToRuleApi,
  releaseConversationHumanOverrideApi,
  replayAutomationTraceApi,
  updateAutomationGovernanceApi,
  updateAutomationRuleApi,
  updateSavedFilterViewApi,
} from "./api";

interface AutomationOrchestrationState {
  overview: IAutomationOverviewStats | null;
  rules: IAutomationRule[];
  traces: IAutomationExecutionTrace[];
  tracesTotal: number;
  governanceConfig: IShopAutomationGovernanceConfig | null;
  savedFilterViews: ISavedFilterView[];
  humanOverrideByConvId: Record<string, IHumanOverrideState>;
  isLoadingOverview: boolean;
  isLoadingRules: boolean;
  isLoadingTraces: boolean;
  isLoadingFilters: boolean;
  isSubmitting: boolean;

  fetchOverview: (shopId: string) => Promise<void>;
  fetchRules: (
    shopId: string,
    domainGroup?: AutomationDomainGroupType,
  ) => Promise<void>;
  createRule: (
    shopId: string,
    payload: {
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
  ) => Promise<IAutomationRule | null>;
  updateRule: (
    shopId: string,
    ruleId: string,
    payload: Partial<{
      name: string;
      description: string;
      domainGroup: AutomationDomainGroupType;
      triggerTopic: DomainEventTopicType;
      triggerFilterJson: IAutomationRuleTriggerFilter | null;
      conditionsJson: IAutomationConditionGroup | null;
      actionsJson: IAutomationActionItem[];
      priority: number;
      cooldownSeconds: number;
      bypassHumanOverride: boolean;
      isActive: boolean;
    }>,
  ) => Promise<IAutomationRule | null>;
  deleteRule: (shopId: string, ruleId: string) => Promise<boolean>;
  dryRunRule: (
    shopId: string,
    ruleId: string,
    payload: {
      conversationId?: string;
      sampleMessageText?: string;
      sampleOrderStatus?: string;
    },
  ) => Promise<IDryRunAutomationRuleResult | null>;

  fetchGovernance: (shopId: string) => Promise<void>;
  updateGovernance: (
    shopId: string,
    payload: {
      humanOverrideCooldownMinutes?: number;
      maxAutomationRecursionDepth?: number;
      pauseBotTagIds?: string[];
      pauseAiTagIds?: string[];
      orderStatusToTagMappingJson?: Record<string, IOrderStatusTagMappingRule>;
    },
  ) => Promise<boolean>;

  fetchTraces: (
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
  ) => Promise<void>;
  replayTrace: (shopId: string, traceId: string) => Promise<boolean>;

  fetchSavedFilterViews: (
    shopId: string,
    targetScope?: SavedFilterTargetScopeType,
  ) => Promise<void>;
  createSavedFilterView: (
    shopId: string,
    payload: {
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
  ) => Promise<ISavedFilterView | null>;
  updateSavedFilterView: (
    shopId: string,
    viewId: string,
    payload: Partial<{
      name: string;
      description: string;
      visibilityScope: SavedFilterVisibilityScopeType;
      targetTeamCode: string | null;
      iconName: string;
      colorOklch: string;
      isPinnedToTabBar: boolean;
      sortOrder: number;
      filterAstJson: IAutomationConditionGroup;
      contentMatcherConfigJson: IContentMatcherRuleConfig | null;
      isActive: boolean;
    }>,
  ) => Promise<ISavedFilterView | null>;
  deleteSavedFilterView: (shopId: string, viewId: string) => Promise<boolean>;
  previewFilterView: (
    shopId: string,
    payload: {
      targetScope: SavedFilterTargetScopeType;
      filterAstJson: IAutomationConditionGroup;
      contentMatcherConfigJson?: IContentMatcherRuleConfig;
    },
  ) => Promise<IPreviewFilterViewResult | null>;
  promoteFilterViewToRule: (
    shopId: string,
    viewId: string,
    payload: {
      code: string;
      name?: string;
      triggerTopic: DomainEventTopicType;
      actionsJson: IAutomationActionItem[];
    },
  ) => Promise<boolean>;

  fetchHumanOverride: (shopId: string, conversationId: string) => Promise<void>;
  releaseHumanOverride: (
    shopId: string,
    conversationId: string,
  ) => Promise<boolean>;
  applyRealtimeHumanOverride: (
    conversationId: string,
    state: IHumanOverrideState,
  ) => void;
}

export const useAutomationOrchestrationStore =
  create<AutomationOrchestrationState>()(
    immer((set) => ({
      overview: null,
      rules: [],
      traces: [],
      tracesTotal: 0,
      governanceConfig: null,
      savedFilterViews: [],
      humanOverrideByConvId: {},
      isLoadingOverview: false,
      isLoadingRules: false,
      isLoadingTraces: false,
      isLoadingFilters: false,
      isSubmitting: false,

      fetchOverview: async (shopId) => {
        set((s) => {
          s.isLoadingOverview = true;
        });
        try {
          const res = await getAutomationOverviewApi(shopId);
          const data = res?.data?.data as IAutomationOverviewStats | undefined;
          set((s) => {
            if (data) {
              s.overview = data;
              s.governanceConfig = data.governanceConfig;
            }
          });
        } catch {
          // Không bật toast ồn ào khi tải nền dashboard Command Center
        } finally {
          set((s) => {
            s.isLoadingOverview = false;
          });
        }
      },

      fetchRules: async (shopId, domainGroup) => {
        set((s) => {
          s.isLoadingRules = true;
        });
        try {
          const res = await listAutomationRulesApi(shopId, domainGroup);
          const data = (res?.data?.data as IAutomationRule[]) || [];
          set((s) => {
            s.rules = data;
          });
        } catch (err: any) {
          showErrorToast(
            err?.response?.data?.message || "Không tải được danh sách luật",
          );
        } finally {
          set((s) => {
            s.isLoadingRules = false;
          });
        }
      },

      createRule: async (shopId, payload) => {
        set((s) => {
          s.isSubmitting = true;
        });
        try {
          const res = await createAutomationRuleApi(shopId, payload);
          const created = res?.data?.data as IAutomationRule;
          set((s) => {
            if (created) {
              s.rules.unshift(created);
            }
          });
          showSuccessToast("Đã tạo luật tự động hóa mới");
          return created ?? null;
        } catch (err: any) {
          showErrorToast(
            err?.response?.data?.message || "Tạo luật tự động hóa thất bại",
          );
          return null;
        } finally {
          set((s) => {
            s.isSubmitting = false;
          });
        }
      },

      updateRule: async (shopId, ruleId, payload) => {
        set((s) => {
          s.isSubmitting = true;
        });
        try {
          const res = await updateAutomationRuleApi(shopId, ruleId, payload);
          const updated = res?.data?.data as IAutomationRule;
          set((s) => {
            const idx = s.rules.findIndex((r) => r.id === ruleId);
            if (idx >= 0 && updated) {
              s.rules[idx] = updated;
            }
          });
          showSuccessToast("Đã cập nhật luật tự động hóa");
          return updated ?? null;
        } catch (err: any) {
          showErrorToast(
            err?.response?.data?.message || "Cập nhật luật thất bại",
          );
          return null;
        } finally {
          set((s) => {
            s.isSubmitting = false;
          });
        }
      },

      deleteRule: async (shopId, ruleId) => {
        set((s) => {
          s.isSubmitting = true;
        });
        try {
          await deleteAutomationRuleApi(shopId, ruleId);
          set((s) => {
            s.rules = s.rules.filter((r) => r.id !== ruleId);
          });
          showSuccessToast("Đã xóa luật tự động hóa");
          return true;
        } catch (err: any) {
          showErrorToast(err?.response?.data?.message || "Xóa luật thất bại");
          return false;
        } finally {
          set((s) => {
            s.isSubmitting = false;
          });
        }
      },

      dryRunRule: async (shopId, ruleId, payload) => {
        set((s) => {
          s.isSubmitting = true;
        });
        try {
          const res = await dryRunAutomationRuleApi(shopId, ruleId, payload);
          return (res?.data?.data as IDryRunAutomationRuleResult) ?? null;
        } catch (err: any) {
          showErrorToast(
            err?.response?.data?.message || "Chạy giả lập luật thất bại",
          );
          return null;
        } finally {
          set((s) => {
            s.isSubmitting = false;
          });
        }
      },

      fetchGovernance: async (shopId) => {
        try {
          const res = await getAutomationGovernanceApi(shopId);
          const data = res?.data?.data as
            | IShopAutomationGovernanceConfig
            | undefined;
          set((s) => {
            if (data) s.governanceConfig = data;
          });
        } catch {
          // Bỏ qua lỗi tải nền
        }
      },

      updateGovernance: async (shopId, payload) => {
        set((s) => {
          s.isSubmitting = true;
        });
        try {
          const res = await updateAutomationGovernanceApi(shopId, payload);
          const updated = res?.data?.data as IShopAutomationGovernanceConfig;
          set((s) => {
            if (updated) s.governanceConfig = updated;
          });
          showSuccessToast("Đã lưu cấu hình phân xử tự động hóa");
          return true;
        } catch (err: any) {
          showErrorToast(
            err?.response?.data?.message || "Lưu cấu hình phân xử thất bại",
          );
          return false;
        } finally {
          set((s) => {
            s.isSubmitting = false;
          });
        }
      },

      fetchTraces: async (shopId, params) => {
        set((s) => {
          s.isLoadingTraces = true;
        });
        try {
          const res = await listAutomationTracesApi(shopId, params);
          const data = res?.data?.data as
            | { items: IAutomationExecutionTrace[]; total: number }
            | undefined;
          set((s) => {
            s.traces = data?.items || [];
            s.tracesTotal = Number(data?.total || 0);
          });
        } catch {
          // Không chặn màn hình khi trace tạm trống
        } finally {
          set((s) => {
            s.isLoadingTraces = false;
          });
        }
      },

      replayTrace: async (shopId, traceId) => {
        set((s) => {
          s.isSubmitting = true;
        });
        try {
          await replayAutomationTraceApi(shopId, traceId);
          showSuccessToast("Đã chạy lại (Replay) bản ghi tự động hóa");
          return true;
        } catch (err: any) {
          showErrorToast(
            err?.response?.data?.message || "Chạy lại bản ghi thất bại",
          );
          return false;
        } finally {
          set((s) => {
            s.isSubmitting = false;
          });
        }
      },

      fetchSavedFilterViews: async (shopId, targetScope) => {
        set((s) => {
          s.isLoadingFilters = true;
        });
        try {
          const res = await listSavedFilterViewsApi(shopId, targetScope);
          const data = (res?.data?.data as ISavedFilterView[]) || [];
          set((s) => {
            s.savedFilterViews = data;
          });
        } catch {
          // Không chặn UI nếu chưa có bộ lọc lưu
        } finally {
          set((s) => {
            s.isLoadingFilters = false;
          });
        }
      },

      createSavedFilterView: async (shopId, payload) => {
        set((s) => {
          s.isSubmitting = true;
        });
        try {
          const res = await createSavedFilterViewApi(shopId, payload);
          const created = res?.data?.data as ISavedFilterView;
          set((s) => {
            if (created) s.savedFilterViews.unshift(created);
          });
          showSuccessToast("Đã lưu bộ lọc nội dung mới");
          return created ?? null;
        } catch (err: any) {
          showErrorToast(
            err?.response?.data?.message || "Lưu bộ lọc nội dung thất bại",
          );
          return null;
        } finally {
          set((s) => {
            s.isSubmitting = false;
          });
        }
      },

      updateSavedFilterView: async (shopId, viewId, payload) => {
        set((s) => {
          s.isSubmitting = true;
        });
        try {
          const res = await updateSavedFilterViewApi(shopId, viewId, payload);
          const updated = res?.data?.data as ISavedFilterView;
          set((s) => {
            const idx = s.savedFilterViews.findIndex((v) => v.id === viewId);
            if (idx >= 0 && updated) {
              s.savedFilterViews[idx] = updated;
            }
          });
          showSuccessToast("Đã cập nhật bộ lọc nội dung");
          return updated ?? null;
        } catch (err: any) {
          showErrorToast(
            err?.response?.data?.message || "Cập nhật bộ lọc thất bại",
          );
          return null;
        } finally {
          set((s) => {
            s.isSubmitting = false;
          });
        }
      },

      deleteSavedFilterView: async (shopId, viewId) => {
        set((s) => {
          s.isSubmitting = true;
        });
        try {
          await deleteSavedFilterViewApi(shopId, viewId);
          set((s) => {
            s.savedFilterViews = s.savedFilterViews.filter(
              (v) => v.id !== viewId,
            );
          });
          showSuccessToast("Đã xóa bộ lọc nội dung");
          return true;
        } catch (err: any) {
          showErrorToast(err?.response?.data?.message || "Xóa bộ lọc thất bại");
          return false;
        } finally {
          set((s) => {
            s.isSubmitting = false;
          });
        }
      },

      previewFilterView: async (shopId, payload) => {
        try {
          const res = await previewSavedFilterViewApi(shopId, payload);
          return (res?.data?.data as IPreviewFilterViewResult) ?? null;
        } catch (err: any) {
          showErrorToast(
            err?.response?.data?.message || "Xem trước bộ lọc thất bại",
          );
          return null;
        }
      },

      promoteFilterViewToRule: async (shopId, viewId, payload) => {
        set((s) => {
          s.isSubmitting = true;
        });
        try {
          const res = await promoteFilterViewToRuleApi(shopId, viewId, payload);
          const data = res?.data?.data as
            | { rule: IAutomationRule; filterView: ISavedFilterView }
            | undefined;
          set((s) => {
            if (data?.rule) s.rules.unshift(data.rule);
            if (data?.filterView) {
              const idx = s.savedFilterViews.findIndex((v) => v.id === viewId);
              if (idx >= 0) s.savedFilterViews[idx] = data.filterView;
            }
          });
          showSuccessToast("Đã chuyển bộ lọc thành luật tự động hóa");
          return true;
        } catch (err: any) {
          showErrorToast(
            err?.response?.data?.message || "Chuyển bộ lọc thành luật thất bại",
          );
          return false;
        } finally {
          set((s) => {
            s.isSubmitting = false;
          });
        }
      },

      fetchHumanOverride: async (shopId, conversationId) => {
        try {
          const res = await getConversationHumanOverrideApi(
            shopId,
            conversationId,
          );
          const data = res?.data?.data as IHumanOverrideState | undefined;
          if (data) {
            set((s) => {
              s.humanOverrideByConvId[conversationId] = data;
            });
          }
        } catch {
          // Không chặn màn hình chat
        }
      },

      releaseHumanOverride: async (shopId, conversationId) => {
        try {
          await releaseConversationHumanOverrideApi(shopId, conversationId);
          set((s) => {
            s.humanOverrideByConvId[conversationId] = {
              active: false,
              remainingSeconds: 0,
              actorUserId: null,
              activatedAt: null,
            };
          });
          showSuccessToast("Đã trả quyền tự động lại cho Bot & AI Agent");
          return true;
        } catch (err: any) {
          showErrorToast(
            err?.response?.data?.message ||
              "Không thể giải phóng khóa tiếp quản",
          );
          return false;
        }
      },

      applyRealtimeHumanOverride: (conversationId, state) => {
        set((s) => {
          s.humanOverrideByConvId[conversationId] = state;
        });
      },
    })),
  );

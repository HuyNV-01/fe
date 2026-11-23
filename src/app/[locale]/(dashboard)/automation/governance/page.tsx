/** biome-ignore-all lint/a11y/noLabelWithoutControl: <explanation> */
"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Save, ShieldAlert, Tags } from "lucide-react";
import {
  ContentSelect,
  GlassBadge,
  GlassSectionHeader,
  GlassSurfaceCard,
  ItemSelect,
  PatternButton,
  Switch,
  TriggerSelect,
  TruncatedText,
} from "@/components/toolkit";
import { Input } from "@/components/ui/input";
import { Select, SelectValue } from "@/components/ui/select";
import { usePermissionStore } from "@/lib/stores/iam/use-permission-store";
import { useTagStore } from "@/lib/stores/tags/use-tag-store";
import { useAutomationOrchestrationStore } from "@/lib/stores/automation-orchestration/use-automation-orchestration-store";
import type { IOrderStatusTagMappingRule } from "@/types/automation-orchestration";

const NONE_TAG_SENTINEL = "__NONE__";

const ORDER_STATUS_CODES = [
  "DRAFT",
  "PENDING_PRICE_APPROVAL",
  "WAITING_DEPOSIT",
  "CONFIRMED",
  "WAITING_PACKING",
  "PACKED_READY_TO_SHIP",
  "HANDED_TO_CARRIER",
  "IN_TRANSIT",
  "DELIVERY_FAILED_RESCUE",
  "DELIVERED",
  "DELIVERED_RECONCILED",
  "RETURNING",
  "RETURNED_RESTOCKED",
  "CANCELLED",
] as const;

export default function AutomationGovernancePage() {
  const t = useTranslations("AutomationOrchestration");
  const activeShopId = usePermissionStore((s) => s.activeShopId);
  const tags = useTagStore((s) => s.tags);
  const fetchShopTags = useTagStore((s) => s.fetchShopTags);

  const governanceConfig = useAutomationOrchestrationStore(
    (s) => s.governanceConfig,
  );
  const isSubmitting = useAutomationOrchestrationStore((s) => s.isSubmitting);
  const fetchGovernance = useAutomationOrchestrationStore(
    (s) => s.fetchGovernance,
  );
  const updateGovernance = useAutomationOrchestrationStore(
    (s) => s.updateGovernance,
  );

  const [cooldownMinutes, setCooldownMinutes] = useState("30");
  const [maxDepth, setMaxDepth] = useState("3");
  const [pauseBotTagIds, setPauseBotTagIds] = useState<string[]>([]);
  const [pauseAiTagIds, setPauseAiTagIds] = useState<string[]>([]);
  const [statusMap, setStatusMap] = useState<
    Record<string, IOrderStatusTagMappingRule>
  >({});

  useEffect(() => {
    if (!activeShopId) return;
    fetchGovernance(activeShopId);
    fetchShopTags(activeShopId);
  }, [activeShopId, fetchGovernance, fetchShopTags]);

  useEffect(() => {
    if (!governanceConfig) return;
    setCooldownMinutes(String(governanceConfig.humanOverrideCooldownMinutes));
    setMaxDepth(String(governanceConfig.maxAutomationRecursionDepth));
    setPauseBotTagIds(governanceConfig.pauseBotTagIds || []);
    setPauseAiTagIds(governanceConfig.pauseAiTagIds || []);
    setStatusMap(governanceConfig.orderStatusToTagMappingJson || {});
  }, [governanceConfig]);

  const toggleTagInList = (
    tagId: string,
    list: string[],
    setter: (next: string[]) => void,
  ) => {
    setter(
      list.includes(tagId)
        ? list.filter((id) => id !== tagId)
        : [...list, tagId],
    );
  };

  const updateStatusRow = (
    statusCode: string,
    patch: Partial<IOrderStatusTagMappingRule>,
  ) => {
    setStatusMap((prev) => ({
      ...prev,
      [statusCode]: {
        isEnabled: true,
        ...(prev[statusCode] || {}),
        ...patch,
      },
    }));
  };

  const handleSave = async () => {
    if (!activeShopId) return;
    await updateGovernance(activeShopId, {
      humanOverrideCooldownMinutes: Math.max(0, Number(cooldownMinutes || 30)),
      maxAutomationRecursionDepth: Math.min(
        5,
        Math.max(1, Number(maxDepth || 3)),
      ),
      pauseBotTagIds,
      pauseAiTagIds,
      orderStatusToTagMappingJson: statusMap,
    });
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      <GlassSectionHeader
        icon={<ShieldAlert className="h-5 w-5" />}
        title={t("governance.title")}
        subtitle={t("governance.subtitle")}
        actions={
          <PatternButton
            type="button"
            size="sm"
            variant="solid"
            color="primary"
            rounded="full"
            isLoading={isSubmitting}
            icon={<Save className="w-3.5 h-3.5" />}
            onClick={handleSave}
          >
            {t("governance.saveBtn")}
          </PatternButton>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <GlassSurfaceCard className="p-5 space-y-4">
          <TruncatedText
            as="h3"
            className="text-sm font-bold text-slate-900 dark:text-white"
          >
            {t("governance.cooldownSectionTitle")}
          </TruncatedText>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {t("governance.cooldownMinutesLabel")}
              </label>
              <Input
                type="number"
                min={0}
                max={1440}
                value={cooldownMinutes}
                onChange={(e) => setCooldownMinutes(e.target.value)}
              />
              <p className="text-[11px] text-slate-500">
                {t("governance.cooldownMinutesHint")}
              </p>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {t("governance.maxDepthLabel")}
              </label>
              <Input
                type="number"
                min={1}
                max={5}
                value={maxDepth}
                onChange={(e) => setMaxDepth(e.target.value)}
              />
              <p className="text-[11px] text-slate-500">
                {t("governance.maxDepthHint")}
              </p>
            </div>
          </div>
        </GlassSurfaceCard>

        <GlassSurfaceCard className="p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5 min-w-0">
            <Tags className="h-4 w-4 text-rose-500 shrink-0" />
            <TruncatedText>{t("governance.tagGateSectionTitle")}</TruncatedText>
          </h3>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {t("governance.pauseBotTagsLabel")}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {tags.length === 0 ? (
                <span className="text-xs text-slate-400">
                  {t("governance.emptyTags")}
                </span>
              ) : (
                tags.map((tag) => {
                  const active = pauseBotTagIds.includes(tag.id);
                  return (
                    <PatternButton
                      key={`bot-${tag.id}`}
                      type="button"
                      size="sm"
                      variant={active ? "solid" : "outline"}
                      color={active ? "danger" : "neutral"}
                      rounded="full"
                      className="h-7 px-2.5 text-xs"
                      onClick={() =>
                        toggleTagInList(
                          tag.id,
                          pauseBotTagIds,
                          setPauseBotTagIds,
                        )
                      }
                    >
                      {tag.name}
                    </PatternButton>
                  );
                })
              )}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {t("governance.pauseAiTagsLabel")}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {tags.map((tag) => {
                const active = pauseAiTagIds.includes(tag.id);
                return (
                  <PatternButton
                    key={`ai-${tag.id}`}
                    type="button"
                    size="sm"
                    variant={active ? "solid" : "outline"}
                    color={active ? "warning" : "neutral"}
                    rounded="full"
                    className="h-7 px-2.5 text-xs"
                    onClick={() =>
                      toggleTagInList(tag.id, pauseAiTagIds, setPauseAiTagIds)
                    }
                  >
                    {tag.name}
                  </PatternButton>
                );
              })}
            </div>
          </div>
        </GlassSurfaceCard>
      </div>

      <GlassSurfaceCard className="p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <TruncatedText
              as="h3"
              className="text-sm font-bold text-slate-900 dark:text-white"
            >
              {t("governance.matrixSectionTitle")}
            </TruncatedText>
            <p className="text-xs text-slate-500 mt-0.5">
              {t("governance.matrixSectionDesc")}
            </p>
          </div>
          <GlassBadge variant="info" className="shrink-0">
            {t("governance.statusCountBadge", {
              count: ORDER_STATUS_CODES.length,
            })}
          </GlassBadge>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/70 dark:border-white/10 text-slate-500">
                <th className="py-2 pr-3">{t("governance.colStatus")}</th>
                <th className="py-2 px-2">{t("governance.colEnabled")}</th>
                <th className="py-2 px-2">{t("governance.colTagId")}</th>
                <th className="py-2 px-2">{t("governance.colOrderTag")}</th>
                <th className="py-2 px-2">{t("governance.colBotFlowId")}</th>
                <th className="py-2 pl-2">
                  {t("governance.colZnsTemplateId")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/50 dark:divide-white/10">
              {ORDER_STATUS_CODES.map((statusCode) => {
                const rule = statusMap[statusCode] || {};
                const selectedTagValue =
                  rule.addTagIds?.[0] || NONE_TAG_SENTINEL;
                return (
                  <tr key={statusCode}>
                    <td className="py-2.5 pr-3 font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap">
                      <TruncatedText>
                        {t(`governance.orderStatuses.${statusCode}`)}
                      </TruncatedText>
                    </td>
                    <td className="py-2.5 px-2">
                      <Switch
                        checked={rule.isEnabled !== false}
                        onCheckedChange={(checked) =>
                          updateStatusRow(statusCode, { isEnabled: checked })
                        }
                      />
                    </td>
                    <td className="py-2.5 px-2 min-w-[180px]">
                      {/* Radix Select forbids empty-string item values; map NONE_TAG_SENTINEL back to [] */}
                      <Select
                        value={selectedTagValue}
                        onValueChange={(v) =>
                          updateStatusRow(statusCode, {
                            addTagIds: v === NONE_TAG_SENTINEL ? [] : [v],
                          })
                        }
                      >
                        <TriggerSelect
                          fluid
                          enableGlassAnchor
                          size="sm"
                          className="h-8 text-xs"
                        >
                          <SelectValue />
                        </TriggerSelect>
                        <ContentSelect>
                          <ItemSelect value={NONE_TAG_SENTINEL}>
                            {t("governance.noTagOption")}
                          </ItemSelect>
                          {tags.map((tag) => (
                            <ItemSelect key={tag.id} value={tag.id}>
                              {tag.name}
                            </ItemSelect>
                          ))}
                        </ContentSelect>
                      </Select>
                    </td>
                    <td className="py-2.5 px-2 min-w-[150px]">
                      <Input
                        className="h-8 text-xs"
                        value={(rule.orderTagLabels || []).join(", ")}
                        onChange={(e) =>
                          updateStatusRow(statusCode, {
                            orderTagLabels: e.target.value
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                        placeholder={t("governance.orderTagPlaceholder")}
                      />
                    </td>
                    <td className="py-2.5 px-2 min-w-[140px]">
                      <Input
                        className="h-8 text-xs"
                        value={rule.triggerBotFlowId || ""}
                        onChange={(e) =>
                          updateStatusRow(statusCode, {
                            triggerBotFlowId: e.target.value.trim() || null,
                          })
                        }
                        placeholder={t("governance.flowIdPlaceholder")}
                      />
                    </td>
                    <td className="py-2.5 pl-2 min-w-[140px]">
                      <Input
                        className="h-8 text-xs"
                        value={rule.zaloZnsTemplateId || ""}
                        onChange={(e) =>
                          updateStatusRow(statusCode, {
                            zaloZnsTemplateId: e.target.value.trim() || null,
                          })
                        }
                        placeholder={t("governance.znsIdPlaceholder")}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </GlassSurfaceCard>
    </div>
  );
}

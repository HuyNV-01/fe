/** biome-ignore-all lint/a11y/noLabelWithoutControl: <explanation> */
"use client";

import { useEffect, useState } from "react";
import { Save, ShieldAlert, Tags } from "lucide-react";
import {
  GlassBadge,
  GlassSectionHeader,
  GlassSurfaceCard,
  PatternButton,
  Switch,
} from "@/components/toolkit";
import { Input } from "@/components/ui/input";
import { usePermissionStore } from "@/lib/stores/iam/use-permission-store";
import { useTagStore } from "@/lib/stores/tags/use-tag-store";
import { useAutomationOrchestrationStore } from "@/lib/stores/automation-orchestration/use-automation-orchestration-store";
import type { IOrderStatusTagMappingRule } from "@/types/automation-orchestration";

const ORDER_STATUS_ROWS: Array<{ code: string; label: string }> = [
  { code: "DRAFT", label: "Đơn nháp (DRAFT)" },
  { code: "PENDING_PRICE_APPROVAL", label: "Chờ duyệt giá / chiết khấu" },
  { code: "WAITING_DEPOSIT", label: "Chờ khách chuyển cọc" },
  { code: "CONFIRMED", label: "Đã chốt đơn (CONFIRMED)" },
  { code: "WAITING_PACKING", label: "Chờ đóng gói kho" },
  { code: "PACKED_READY_TO_SHIP", label: "Đã đóng gói chờ lấy hàng" },
  { code: "HANDED_TO_CARRIER", label: "Đã bàn giao đơn vị vận chuyển" },
  { code: "IN_TRANSIT", label: "Đang giao hàng (IN_TRANSIT)" },
  { code: "DELIVERY_FAILED_RESCUE", label: "Giao thất bại — Cần giải cứu" },
  { code: "DELIVERED", label: "Đã giao thành công" },
  { code: "DELIVERED_RECONCILED", label: "Đã đối soát COD hoàn tất" },
  { code: "RETURNING", label: "Đang chuyển hoàn về kho" },
  { code: "RETURNED_RESTOCKED", label: "Đã nhận hoàn & nhập lại kho" },
  { code: "CANCELLED", label: "Đơn đã hủy (CANCELLED)" },
];

export default function AutomationGovernancePage() {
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
        title="Phân Xử 3 Tầng & Ma Trận 14 Trạng Thái Đơn POS/OMS"
        subtitle="Kiểm soát Human-Override Cooldown, Tag-Gate chặn Bot/AI và tự động đồng bộ Thẻ hội thoại theo trạng thái đơn"
        actions={
          <PatternButton
            size="sm"
            rounded="full"
            disabled={isSubmitting}
            onClick={handleSave}
          >
            <Save className="h-4 w-4 mr-1" />
            Lưu cấu hình phân xử
          </PatternButton>
        }
      />

      {/* Cấu hình trọng tài 3 tầng */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <GlassSurfaceCard className="p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            1. Cửa sổ Human-Override & Ngưỡng chống lặp đệ quy
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Human-Override Cooldown (phút)
              </label>
              <Input
                type="number"
                min={0}
                max={1440}
                value={cooldownMinutes}
                onChange={(e) => setCooldownMinutes(e.target.value)}
              />
              <p className="text-[11px] text-slate-500">
                Tạm dừng Bot & AI Autopilot khi Sale vừa gửi tin thủ công.
              </p>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Độ sâu đệ quy tối đa (1–5)
              </label>
              <Input
                type="number"
                min={1}
                max={5}
                value={maxDepth}
                onChange={(e) => setMaxDepth(e.target.value)}
              />
              <p className="text-[11px] text-slate-500">
                Tự động cắt chuỗi nếu luật A kích hoạt luật B lặp quá ngưỡng.
              </p>
            </div>
          </div>
        </GlassSurfaceCard>

        <GlassSurfaceCard className="p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Tags className="h-4 w-4 text-rose-500" />
            2. Tag-Gate (Thẻ chặn Botcake & AI Agent)
          </h3>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Thẻ tạm dừng Botcake Flow
            </div>
            <div className="flex flex-wrap gap-1.5">
              {tags.length === 0 ? (
                <span className="text-xs text-slate-400">
                  Chưa có Thẻ nào trong cửa hàng.
                </span>
              ) : (
                tags.map((tag) => {
                  const active = pauseBotTagIds.includes(tag.id);
                  return (
                    <button
                      key={`bot-${tag.id}`}
                      type="button"
                      onClick={() =>
                        toggleTagInList(
                          tag.id,
                          pauseBotTagIds,
                          setPauseBotTagIds,
                        )
                      }
                      className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                        active
                          ? "bg-rose-600 text-white border-rose-600"
                          : "bg-white/70 dark:bg-white/5 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/15"
                      }`}
                    >
                      {tag.name}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Thẻ tạm dừng Local AI Agent Autopilot
            </div>
            <div className="flex flex-wrap gap-1.5">
              {tags.map((tag) => {
                const active = pauseAiTagIds.includes(tag.id);
                return (
                  <button
                    key={`ai-${tag.id}`}
                    type="button"
                    onClick={() =>
                      toggleTagInList(tag.id, pauseAiTagIds, setPauseAiTagIds)
                    }
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                      active
                        ? "bg-amber-600 text-white border-amber-600"
                        : "bg-white/70 dark:bg-white/5 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/15"
                    }`}
                  >
                    {tag.name}
                  </button>
                );
              })}
            </div>
          </div>
        </GlassSurfaceCard>
      </div>

      {/* Ma trận 14 trạng thái đơn POS/OMS <-> Thẻ & Bot/ZNS */}
      <GlassSurfaceCard className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              3. Ma trận đồng bộ 14 Trạng thái Đơn hàng POS/OMS ↔ Thẻ & Kịch bản
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Khi đơn hàng chuyển trạng thái, hệ thống tự động gắn/gỡ Thẻ hội
              thoại, cập nhật Thẻ đơn POS (`orderTagsJson`) và gửi Zalo ZNS.
            </p>
          </div>
          <GlassBadge variant="info">14 Trạng thái</GlassBadge>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/70 dark:border-white/10 text-slate-500">
                <th className="py-2 pr-3">Trạng thái đơn</th>
                <th className="py-2 px-2">Bật</th>
                <th className="py-2 px-2">Gắn Thẻ hội thoại (Tag ID)</th>
                <th className="py-2 px-2">Nhãn Thẻ đơn POS</th>
                <th className="py-2 px-2">Bot Flow ID</th>
                <th className="py-2 pl-2">Zalo ZNS Template ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/50 dark:divide-white/10">
              {ORDER_STATUS_ROWS.map((row) => {
                const rule = statusMap[row.code] || {};
                return (
                  <tr key={row.code}>
                    <td className="py-2.5 pr-3 font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap">
                      {row.label}
                    </td>
                    <td className="py-2.5 px-2">
                      <Switch
                        checked={rule.isEnabled !== false}
                        onCheckedChange={(checked) =>
                          updateStatusRow(row.code, { isEnabled: checked })
                        }
                      />
                    </td>
                    <td className="py-2.5 px-2 min-w-[160px]">
                      <select
                        value={rule.addTagIds?.[0] || ""}
                        onChange={(e) =>
                          updateStatusRow(row.code, {
                            addTagIds: e.target.value ? [e.target.value] : [],
                          })
                        }
                        className="w-full h-8 rounded-lg border border-slate-200 dark:border-white/15 bg-white/80 dark:bg-slate-900/70 px-2 text-xs"
                      >
                        <option value="">-- Không gắn thẻ --</option>
                        {tags.map((tag) => (
                          <option key={tag.id} value={tag.id}>
                            {tag.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2.5 px-2 min-w-[150px]">
                      <Input
                        className="h-8 text-xs"
                        value={(rule.orderTagLabels || []).join(", ")}
                        onChange={(e) =>
                          updateStatusRow(row.code, {
                            orderTagLabels: e.target.value
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                        placeholder="VD: CAN_GIAI_CUU"
                      />
                    </td>
                    <td className="py-2.5 px-2 min-w-[140px]">
                      <Input
                        className="h-8 text-xs"
                        value={rule.triggerBotFlowId || ""}
                        onChange={(e) =>
                          updateStatusRow(row.code, {
                            triggerBotFlowId: e.target.value.trim() || null,
                          })
                        }
                        placeholder="Flow ID..."
                      />
                    </td>
                    <td className="py-2.5 pl-2 min-w-[140px]">
                      <Input
                        className="h-8 text-xs"
                        value={rule.zaloZnsTemplateId || ""}
                        onChange={(e) =>
                          updateStatusRow(row.code, {
                            zaloZnsTemplateId: e.target.value.trim() || null,
                          })
                        }
                        placeholder="ZNS Template ID..."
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

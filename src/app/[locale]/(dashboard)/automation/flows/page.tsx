"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { GitBranch, Play, Plus, Save, Settings2, Trash2 } from "lucide-react";
import {
  ContentSelect,
  GlassBadge,
  GlassSectionHeader,
  GlassSheet,
  GlassSurfaceCard,
  ItemSelect,
  LiquidGlassCard,
  LiquidGlassInput,
  PatternButton,
  ScrollArea,
  ScrollBar,
  Switch,
  TriggerSelect,
} from "@/components/toolkit";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { usePermissionStore } from "@/lib/stores/iam/use-permission-store";
import { useBotAutomationStore } from "@/lib/stores/bot-automation/use-bot-automation-store";
import type {
  BotFlowNodeType,
  BotFlowTriggerType,
  IBotFlowEdge,
  IBotFlowNode,
} from "@/types/bot-automation";

const NODE_PALETTE_TYPES: BotFlowNodeType[] = [
  "TRIGGER",
  "COMMENT_ACTION",
  "SEND_MESSAGE",
  "COLLECT_INPUT",
  "CONDITION_BRANCH",
  "DELAY_TIMER",
  "TAG_AND_CRM_ACTION",
  "POS_CART_ACTION",
  "HANDOFF",
];

export default function BotFlowsPage() {
  const t = useTranslations("BotAutomation.Flows");
  const activeShopId = usePermissionStore((s) => s.activeShopId);

  const botFlows = useBotAutomationStore((s) => s.botFlows);
  const isSubmitting = useBotAutomationStore((s) => s.isSubmitting);
  const fetchBotFlows = useBotAutomationStore((s) => s.fetchBotFlows);
  const saveBotFlow = useBotAutomationStore((s) => s.saveBotFlow);

  const [selectedFlowId, setSelectedFlowId] = useState<string | undefined>(
    undefined,
  );
  const [flowName, setFlowName] = useState(() => t("defaults.flowName"));
  const [triggerType, setTriggerType] =
    useState<BotFlowTriggerType>("POST_COMMENT");
  const [isActive, setIsActive] = useState(true);
  const [nodes, setNodes] = useState<IBotFlowNode[]>(() => [
    {
      id: "node_trigger_1",
      type: "TRIGGER",
      label: t("defaults.triggerNodeLabel"),
      position: { x: 40, y: 40 },
      config: { keywords: t("defaults.triggerKeywords").split(",") },
    },
    {
      id: "node_comment_2",
      type: "COMMENT_ACTION",
      label: t("defaults.commentNodeLabel"),
      position: { x: 340, y: 40 },
      config: {
        autoLikeComment: true,
        autoHideMode: "ONLY_WITH_PHONE",
        publicReplySpintax: t("defaults.publicReplySpintax"),
        sendPrivateReply: true,
        privateReplySpintax: t("defaults.privateReplySpintax"),
      },
    },
  ]);
  const [edges, setEdges] = useState<IBotFlowEdge[]>([
    {
      id: "edge_1_2",
      sourceNodeId: "node_trigger_1",
      targetNodeId: "node_comment_2",
      sourceHandle: "DEFAULT",
    },
  ]);

  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const editingNode = nodes.find((n) => n.id === editingNodeId) ?? null;

  useEffect(() => {
    if (activeShopId) {
      fetchBotFlows(activeShopId);
    }
  }, [activeShopId, fetchBotFlows]);

  const handleAddNode = (type: BotFlowNodeType) => {
    const newId = `node_${type.toLowerCase()}_${Date.now()}`;
    const lastNode = nodes[nodes.length - 1];
    const newNode: IBotFlowNode = {
      id: newId,
      type,
      label: t(`nodePalette.${type}`),
      position: {
        x: (nodes.length % 3) * 280 + 40,
        y: Math.floor(nodes.length / 3) * 160 + 40,
      },
      config: {},
    };
    setNodes((prev) => [...prev, newNode]);
    if (lastNode) {
      setEdges((prev) => [
        ...prev,
        {
          id: `edge_${lastNode.id}_${newId}`,
          sourceNodeId: lastNode.id,
          targetNodeId: newId,
        },
      ]);
    }
    setEditingNodeId(newId);
  };

  const handleUpdateNodeConfig = (patch: Record<string, unknown>) => {
    if (!editingNodeId) return;
    setNodes((prev) =>
      prev.map((n) =>
        n.id === editingNodeId
          ? { ...n, config: { ...n.config, ...patch } }
          : n,
      ),
    );
  };

  const handleSaveFlow = async () => {
    if (!activeShopId || !flowName.trim()) return;
    await saveBotFlow(activeShopId, {
      flowId: selectedFlowId,
      name: flowName,
      triggerType,
      nodesJson: nodes,
      edgesJson: edges,
      isActive,
    });
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-5">
      <GlassSectionHeader
        icon={<GitBranch className="h-5 w-5" />}
        title={t("title")}
        subtitle={t("subtitle")}
        actions={
          <PatternButton
            type="button"
            variant="solid"
            color="primary"
            size="sm"
            rounded="full"
            isLoading={isSubmitting}
            onClick={handleSaveFlow}
          >
            <Save className="h-4 w-4 mr-1" />
            {t("saveFlow")}
          </PatternButton>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <GlassSurfaceCard
          className="lg:col-span-3 space-y-3"
          header={<h3 className="text-sm font-bold">{t("savedFlows")}</h3>}
        >
          <ScrollArea className="h-[460px] pr-2">
            <div className="space-y-2">
              {botFlows.map((flow) => (
                <LiquidGlassCard
                  key={flow.id}
                  variant={selectedFlowId === flow.id ? "primary" : "secondary"}
                  opacity="30"
                  blur="sm"
                  rounded="xl"
                  className="p-3 cursor-pointer"
                  onClick={() => {
                    setSelectedFlowId(flow.id);
                    setFlowName(flow.name);
                    setTriggerType(flow.triggerType);
                    setIsActive(flow.isActive);
                    setNodes(flow.nodesJson ?? []);
                    setEdges(flow.edgesJson ?? []);
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold truncate">
                      {flow.name}
                    </span>
                    <GlassBadge
                      variant={flow.isActive ? "success" : "secondary"}
                      size="sm"
                    >
                      {flow.isActive ? "ON" : "OFF"}
                    </GlassBadge>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    {t("flowTriggerStats", {
                      triggerType: flow.triggerType,
                      count: flow.totalTriggeredCount,
                    })}
                  </p>
                </LiquidGlassCard>
              ))}
            </div>
            <ScrollBar orientation="vertical" />
          </ScrollArea>
        </GlassSurfaceCard>

        <GlassSurfaceCard
          className="lg:col-span-9 space-y-4"
          header={
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
              <div className="sm:col-span-5">
                <LiquidGlassInput className="w-full h-10 overflow-hidden p-0">
                  <Input
                    value={flowName}
                    onChange={(e) => setFlowName(e.target.value)}
                    placeholder={t("flowNamePlaceholder")}
                    className="h-full w-full bg-transparent! border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-3"
                  />
                </LiquidGlassInput>
              </div>
              <div className="sm:col-span-4">
                <Select
                  value={triggerType}
                  onValueChange={(v) => setTriggerType(v as BotFlowTriggerType)}
                >
                  <TriggerSelect placeholder={t("triggerType")} />
                  <ContentSelect>
                    <ItemSelect value="POST_COMMENT">
                      {t("triggers.postComment")}
                    </ItemSelect>
                    <ItemSelect value="KEYWORD_MESSAGE">
                      {t("triggers.keywordMessage")}
                    </ItemSelect>
                    <ItemSelect value="LIVESTREAM_COMMENT">
                      {t("triggers.livestreamComment")}
                    </ItemSelect>
                    <ItemSelect value="CTWA_AD_CLICK">
                      {t("triggers.ctwaAdClick")}
                    </ItemSelect>
                    <ItemSelect value="ZALO_OA_FOLLOW">
                      {t("triggers.zaloOaFollow")}
                    </ItemSelect>
                    <ItemSelect value="ORDER_STATUS_CHANGED">
                      {t("triggers.orderStatusChanged")}
                    </ItemSelect>
                  </ContentSelect>
                </Select>
              </div>
              <div className="sm:col-span-3 flex items-center justify-end gap-2">
                <span className="text-xs font-medium">{t("activeToggle")}</span>
                <Switch checked={isActive} onCheckedChange={setIsActive} />
              </div>
            </div>
          }
        >
          <div className="flex flex-wrap gap-1.5">
            {NODE_PALETTE_TYPES.map((nodeType) => (
              <PatternButton
                key={nodeType}
                type="button"
                variant="outline"
                size="sm"
                rounded="full"
                onClick={() => handleAddNode(nodeType)}
              >
                <Plus className="h-3.5 w-3.5 mr-1" />
                {t(`nodePalette.${nodeType}`)}
              </PatternButton>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 pt-2">
            {nodes.map((node, index) => (
              <LiquidGlassCard
                key={node.id}
                variant={editingNodeId === node.id ? "primary" : "frosted"}
                opacity="40"
                blur="md"
                rounded="xl"
                className="p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <GlassBadge variant="accent" size="sm">
                    #{index + 1} {node.type}
                  </GlassBadge>
                  <div className="flex items-center gap-1">
                    <PatternButton
                      type="button"
                      variant="ghost"
                      size="icon"
                      rounded="full"
                      onClick={() => setEditingNodeId(node.id)}
                    >
                      <Settings2 className="h-3.5 w-3.5" />
                    </PatternButton>
                    {node.type !== "TRIGGER" && (
                      <PatternButton
                        type="button"
                        variant="ghost"
                        color="danger"
                        size="icon"
                        rounded="full"
                        onClick={() => {
                          setNodes((prev) =>
                            prev.filter((n) => n.id !== node.id),
                          );
                          setEdges((prev) =>
                            prev.filter(
                              (e) =>
                                e.sourceNodeId !== node.id &&
                                e.targetNodeId !== node.id,
                            ),
                          );
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </PatternButton>
                    )}
                  </div>
                </div>
                <p className="text-xs font-semibold text-foreground">
                  {node.label}
                </p>
                <p className="text-[11px] text-muted-foreground line-clamp-2">
                  {JSON.stringify(node.config)}
                </p>
              </LiquidGlassCard>
            ))}
          </div>
        </GlassSurfaceCard>
      </div>

      <GlassSheet
        open={Boolean(editingNode)}
        onOpenChange={(open) => !open && setEditingNodeId(null)}
        title={editingNode ? `${t("configureNode")}: ${editingNode.type}` : ""}
        description={editingNode?.label}
      >
        {editingNode && (
          <div className="space-y-4">
            <LiquidGlassInput className="w-full h-10 overflow-hidden p-0">
              <Input
                value={editingNode.label}
                onChange={(e) =>
                  setNodes((prev) =>
                    prev.map((n) =>
                      n.id === editingNode.id
                        ? { ...n, label: e.target.value }
                        : n,
                    ),
                  )
                }
                placeholder={t("nodeLabelPlaceholder")}
                className="h-full w-full bg-transparent! border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-3"
              />
            </LiquidGlassInput>

            {editingNode.type === "COMMENT_ACTION" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">
                    {t("autoLikeComment")}
                  </span>
                  <Switch
                    checked={Boolean(editingNode.config.autoLikeComment)}
                    onCheckedChange={(v) =>
                      handleUpdateNodeConfig({ autoLikeComment: v })
                    }
                  />
                </div>
                <Select
                  value={String(
                    editingNode.config.autoHideMode ?? "ONLY_WITH_PHONE",
                  )}
                  onValueChange={(v) =>
                    handleUpdateNodeConfig({ autoHideMode: v })
                  }
                >
                  <TriggerSelect placeholder={t("autoHideMode")} />
                  <ContentSelect>
                    <ItemSelect value="ONLY_WITH_PHONE">
                      {t("autoHideModes.onlyWithPhone")}
                    </ItemSelect>
                    <ItemSelect value="ALWAYS">
                      {t("autoHideModes.always")}
                    </ItemSelect>
                    <ItemSelect value="NEVER">
                      {t("autoHideModes.never")}
                    </ItemSelect>
                  </ContentSelect>
                </Select>
                <Textarea
                  rows={3}
                  value={String(editingNode.config.publicReplySpintax ?? "")}
                  onChange={(e) =>
                    handleUpdateNodeConfig({
                      publicReplySpintax: e.target.value,
                    })
                  }
                  placeholder={t("placeholders.publicReplySpintax")}
                />
                <Textarea
                  rows={3}
                  value={String(editingNode.config.privateReplySpintax ?? "")}
                  onChange={(e) =>
                    handleUpdateNodeConfig({
                      sendPrivateReply: true,
                      privateReplySpintax: e.target.value,
                    })
                  }
                  placeholder={t("placeholders.privateReplySpintax")}
                />
              </div>
            )}

            {editingNode.type === "SEND_MESSAGE" && (
              <Textarea
                rows={4}
                value={String(editingNode.config.messageSpintax ?? "")}
                onChange={(e) =>
                  handleUpdateNodeConfig({ messageSpintax: e.target.value })
                }
                placeholder={t("placeholders.sendMessageSpintax")}
              />
            )}

            {editingNode.type === "DELAY_TIMER" && (
              <div className="space-y-3">
                <LiquidGlassInput className="w-full h-10 overflow-hidden p-0">
                  <Input
                    type="number"
                    value={String(editingNode.config.delayMinutes ?? 30)}
                    onChange={(e) =>
                      handleUpdateNodeConfig({
                        delayMinutes: Number(e.target.value || 30),
                      })
                    }
                    placeholder={t("placeholders.delayMinutes")}
                    className="h-full w-full bg-transparent! border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-3"
                  />
                </LiquidGlassInput>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">
                    {t("abortIfOrderCreated")}
                  </span>
                  <Switch
                    checked={Boolean(
                      editingNode.config.abortIfOrderCreated ?? true,
                    )}
                    onCheckedChange={(v) =>
                      handleUpdateNodeConfig({ abortIfOrderCreated: v })
                    }
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </GlassSheet>
    </div>
  );
}

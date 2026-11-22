"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Megaphone, Pause, Play, Plus, ShieldAlert } from "lucide-react";
import {
  GlassAlert,
  GlassBadge,
  GlassEmptyState,
  GlassModal,
  GlassSectionHeader,
  GlassSurfaceCard,
  LiquidGlassInput,
  PatternButton,
  Switch,
} from "@/components/toolkit";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { usePermissionStore } from "@/lib/stores/iam/use-permission-store";
import { useBotAutomationStore } from "@/lib/stores/bot-automation/use-bot-automation-store";

export default function BotBroadcastsPage() {
  const t = useTranslations("BotAutomation.Broadcasts");
  const activeShopId = usePermissionStore((s) => s.activeShopId);

  const campaigns = useBotAutomationStore((s) => s.broadcastCampaigns);
  const isSubmitting = useBotAutomationStore((s) => s.isSubmitting);
  const fetchBroadcasts = useBotAutomationStore((s) => s.fetchBroadcasts);
  const createBroadcast = useBotAutomationStore((s) => s.createBroadcast);
  const launchBroadcast = useBotAutomationStore((s) => s.launchBroadcast);
  const pauseBroadcast = useBotAutomationStore((s) => s.pauseBroadcast);

  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [channelId, setChannelId] = useState("");
  const [spintax, setSpintax] = useState(() => t("defaults.spintax"));
  const [rateLimit, setRateLimit] = useState("25");
  const [allowZns, setAllowZns] = useState(true);
  const [znsTemplateId, setZnsTemplateId] = useState("");

  useEffect(() => {
    if (activeShopId) {
      fetchBroadcasts(activeShopId);
    }
  }, [activeShopId, fetchBroadcasts]);

  const handleCreate = async () => {
    if (!activeShopId || !name.trim() || !channelId.trim()) return;
    await createBroadcast(activeShopId, {
      name,
      channelIntegrationId: channelId,
      messageSpintax: spintax,
      rateLimitPerMinute: Number(rateLimit || 25),
      allowZaloZnsFallback: allowZns,
      fallbackZnsTemplateId: znsTemplateId || undefined,
      circuitBreakerErrorThreshold: 0.015,
    });
    setModalOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-5">
      <GlassSectionHeader
        icon={<Megaphone className="h-5 w-5" />}
        title={t("title")}
        subtitle={t("subtitle")}
        actions={
          <PatternButton
            type="button"
            variant="solid"
            color="primary"
            size="sm"
            rounded="full"
            onClick={() => setModalOpen(true)}
          >
            <Plus className="h-4 w-4 mr-1" />
            {t("createCampaign")}
          </PatternButton>
        }
      />

      <GlassAlert
        variant="info"
        title={t("safetyGuardTitle")}
        description={t("safetyGuardDesc")}
      />

      {campaigns.length === 0 ? (
        <GlassSurfaceCard>
          <GlassEmptyState
            icon={<Megaphone className="h-7 w-7" />}
            title={t("emptyTitle")}
            description={t("emptyDesc")}
          />
        </GlassSurfaceCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {campaigns.map((c) => (
            <GlassSurfaceCard
              key={c.id}
              header={
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold truncate">{c.name}</h3>
                  <GlassBadge
                    variant={
                      c.status === "PAUSED_CIRCUIT_BREAKER"
                        ? "danger"
                        : c.status === "RUNNING"
                          ? "success"
                          : "secondary"
                    }
                    size="sm"
                  >
                    {c.status}
                  </GlassBadge>
                </div>
              }
              footer={
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground">
                    {t("footerMeta", {
                      rate: c.rateLimitPerMinute,
                      znsCount: c.sentViaZnsCount,
                    })}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {c.status === "DRAFT" && (
                      <PatternButton
                        type="button"
                        variant="solid"
                        color="primary"
                        size="sm"
                        rounded="full"
                        onClick={() =>
                          activeShopId && launchBroadcast(activeShopId, c.id)
                        }
                      >
                        <Play className="h-3.5 w-3.5 mr-1" />
                        {t("launch")}
                      </PatternButton>
                    )}
                    {c.status === "RUNNING" && (
                      <PatternButton
                        type="button"
                        variant="outline"
                        color="warning"
                        size="sm"
                        rounded="full"
                        onClick={() =>
                          activeShopId && pauseBroadcast(activeShopId, c.id)
                        }
                      >
                        <Pause className="h-3.5 w-3.5 mr-1" />
                        {t("pause")}
                      </PatternButton>
                    )}
                  </div>
                </div>
              }
            >
              <div className="space-y-2 text-xs">
                <p className="text-muted-foreground line-clamp-2">
                  {c.messageSpintax}
                </p>
                <div className="flex flex-wrap gap-2">
                  <GlassBadge variant="info" size="sm">
                    {t("badges.totalAudience", { count: c.totalAudienceCount })}
                  </GlassBadge>
                  <GlassBadge variant="success" size="sm">
                    {t("badges.sentSuccess", { count: c.sentSuccessCount })}
                  </GlassBadge>
                  <GlassBadge variant="danger" size="sm">
                    {t("badges.failedOrBlocked", {
                      count: c.failedOrBlockedCount,
                    })}
                  </GlassBadge>
                </div>
                {c.circuitBreakerTrippedReason && (
                  <p className="text-xs text-red-500 font-medium inline-flex items-center gap-1">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    {c.circuitBreakerTrippedReason}
                  </p>
                )}
              </div>
            </GlassSurfaceCard>
          ))}
        </div>
      )}

      <GlassModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={t("createCampaign")}
        size="lg"
        footer={
          <>
            <PatternButton
              type="button"
              variant="ghost"
              size="sm"
              rounded="full"
              onClick={() => setModalOpen(false)}
            >
              {t("cancel")}
            </PatternButton>
            <PatternButton
              type="button"
              variant="solid"
              color="primary"
              size="sm"
              rounded="full"
              isLoading={isSubmitting}
              onClick={handleCreate}
            >
              {t("save")}
            </PatternButton>
          </>
        }
      >
        <div className="space-y-3">
          <LiquidGlassInput className="w-full h-10 overflow-hidden p-0">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("fields.name")}
              className="h-full w-full bg-transparent! border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-3"
            />
          </LiquidGlassInput>
          <LiquidGlassInput className="w-full h-10 overflow-hidden p-0">
            <Input
              value={channelId}
              onChange={(e) => setChannelId(e.target.value)}
              placeholder={t("fields.channelId")}
              className="h-full w-full bg-transparent! border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-3"
            />
          </LiquidGlassInput>
          <Textarea
            rows={4}
            value={spintax}
            onChange={(e) => setSpintax(e.target.value)}
            placeholder={t("fields.spintax")}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <LiquidGlassInput className="w-full h-10 overflow-hidden p-0">
              <Input
                type="number"
                min="15"
                max="40"
                value={rateLimit}
                onChange={(e) => setRateLimit(e.target.value)}
                placeholder={t("fields.rateLimit")}
                className="h-full w-full bg-transparent! border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-3"
              />
            </LiquidGlassInput>
            <LiquidGlassInput className="w-full h-10 overflow-hidden p-0">
              <Input
                value={znsTemplateId}
                onChange={(e) => setZnsTemplateId(e.target.value)}
                placeholder={t("fields.znsTemplateId")}
                className="h-full w-full bg-transparent! border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-3"
              />
            </LiquidGlassInput>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-border/50 px-3 py-2">
            <span className="text-xs font-medium">{t("fields.allowZns")}</span>
            <Switch checked={allowZns} onCheckedChange={setAllowZns} />
          </div>
        </div>
      </GlassModal>
    </div>
  );
}

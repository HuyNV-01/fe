"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Clock, ShieldAlert, XCircle } from "lucide-react";
import {
  GlassBadge,
  GlassEmptyState,
  GlassSectionHeader,
  GlassSurfaceCard,
  GlassTabs,
  PatternButton,
} from "@/components/toolkit";
import { usePermissionStore } from "@/lib/stores/iam/use-permission-store";
import { useBotAutomationStore } from "@/lib/stores/bot-automation/use-bot-automation-store";

type SequenceFilterTab =
  | "ALL"
  | "ACTIVE"
  | "CANCELLED_ON_ORDER_GOAL"
  | "COMPLETED";

export default function BotSequencesPage() {
  const t = useTranslations("BotAutomation.Sequences");
  const activeShopId = usePermissionStore((s) => s.activeShopId);

  const subscriptions = useBotAutomationStore((s) => s.sequenceSubscriptions);
  const fetchSequences = useBotAutomationStore((s) => s.fetchSequences);
  const cancelSequence = useBotAutomationStore((s) => s.cancelSequence);

  const [tab, setTab] = useState<SequenceFilterTab>("ALL");

  useEffect(() => {
    if (activeShopId) {
      fetchSequences(activeShopId, tab === "ALL" ? undefined : tab);
    }
  }, [activeShopId, tab, fetchSequences]);

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-5">
      <GlassSectionHeader
        icon={<Clock className="h-5 w-5" />}
        title={t("title")}
        subtitle={t("subtitle")}
      />

      <GlassTabs
        value={tab}
        onValueChange={setTab}
        items={[
          { key: "ALL", label: t("tabs.all"), badge: subscriptions.length },
          { key: "ACTIVE", label: t("tabs.active") },
          { key: "CANCELLED_ON_ORDER_GOAL", label: t("tabs.smartCancelled") },
          { key: "COMPLETED", label: t("tabs.completed") },
        ]}
      />

      <GlassSurfaceCard>
        {subscriptions.length === 0 ? (
          <GlassEmptyState
            icon={<ShieldAlert className="h-7 w-7" />}
            title={t("emptyTitle")}
            description={t("emptyDesc")}
          />
        ) : (
          <div className="space-y-2.5">
            {subscriptions.map((sub) => (
              <div
                key={sub.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/40 p-3.5"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold">
                      {t("conversationLabel", {
                        id: sub.conversationId.slice(0, 8),
                      })}
                    </span>
                    <GlassBadge
                      variant={
                        sub.status === "CANCELLED_ON_ORDER_GOAL"
                          ? "success"
                          : sub.status === "ACTIVE"
                            ? "info"
                            : "secondary"
                      }
                      size="sm"
                    >
                      {sub.status}
                    </GlassBadge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {t("stepProgress", {
                      current: sub.currentStepIndex,
                      total: sub.totalSteps,
                    })}
                    {sub.cancelledReason ? ` • ${sub.cancelledReason}` : ""}
                  </p>
                </div>
                {sub.status === "ACTIVE" && (
                  <PatternButton
                    type="button"
                    variant="outline"
                    color="danger"
                    size="sm"
                    rounded="full"
                    onClick={() =>
                      activeShopId && cancelSequence(activeShopId, sub.id)
                    }
                  >
                    <XCircle className="h-3.5 w-3.5 mr-1" />
                    {t("cancelManual")}
                  </PatternButton>
                )}
              </div>
            ))}
          </div>
        )}
      </GlassSurfaceCard>
    </div>
  );
}

"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { Award } from "lucide-react";
import {
  GlassBadge,
  GlassSectionHeader,
  GlassSurfaceCard,
} from "@/components/toolkit";
import { usePermissionStore } from "@/lib/stores/iam/use-permission-store";
import { useFinancePnLStore } from "@/lib/stores/finance-pnl/use-finance-pnl-store";

export default function WorkforcePerformancePage() {
  const t = useTranslations("WorkforceAnalytics.Performance");
  const activeShopId = usePermissionStore((s) => s.activeShopId);

  const workforceSla = useFinancePnLStore((s) => s.workforceSla);
  const fetchWorkforceAnalytics = useFinancePnLStore(
    (s) => s.fetchWorkforceAnalytics,
  );

  useEffect(() => {
    if (activeShopId) fetchWorkforceAnalytics(activeShopId);
  }, [activeShopId, fetchWorkforceAnalytics]);

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-5">
      <GlassSectionHeader
        icon={<Award className="h-5 w-5" />}
        title={t("title")}
        subtitle={t("subtitle")}
      />
      <GlassSurfaceCard>
        <div className="space-y-2.5">
          {workforceSla.map((row) => (
            <div
              key={row.userId}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/40 p-3.5 text-xs"
            >
              <div>
                <p className="font-bold">
                  {t("agentHeader", {
                    id: row.userId.slice(0, 8),
                    role: row.role,
                  })}
                </p>
                <p className="text-muted-foreground">
                  {t("agentStats", {
                    handled: row.handledConversations,
                    phones: row.phoneCollectedCount,
                    orders: row.orderCreatedCount,
                  })}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <GlassBadge
                  variant={
                    row.slaCompliancePercent >= 90 ? "success" : "warning"
                  }
                >
                  SLA: {row.slaCompliancePercent}%
                </GlassBadge>
                <GlassBadge variant="info">
                  {t("badges.conversionRate", {
                    percent: row.conversionRatePercent,
                  })}
                </GlassBadge>
                {row.ghostedCount > 0 && (
                  <GlassBadge variant="danger">
                    {t("badges.ghostedCount", { count: row.ghostedCount })}
                  </GlassBadge>
                )}
              </div>
            </div>
          ))}
        </div>
      </GlassSurfaceCard>
    </div>
  );
}

"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { Coins } from "lucide-react";
import {
  GlassBadge,
  GlassSectionHeader,
  GlassSurfaceCard,
} from "@/components/toolkit";
import { usePermissionStore } from "@/lib/stores/iam/use-permission-store";
import { useFinancePnLStore } from "@/lib/stores/finance-pnl/use-finance-pnl-store";

export default function WorkforceCommissionsPage() {
  const t = useTranslations("WorkforceAnalytics.Commissions");
  const activeShopId = usePermissionStore((s) => s.activeShopId);

  const report = useFinancePnLStore((s) => s.commissionReport);
  const fetchWorkforceAnalytics = useFinancePnLStore(
    (s) => s.fetchWorkforceAnalytics,
  );

  useEffect(() => {
    if (activeShopId) fetchWorkforceAnalytics(activeShopId);
  }, [activeShopId, fetchWorkforceAnalytics]);

  const fmt = (v: number) =>
    t("currencyAmount", { amount: new Intl.NumberFormat("vi-VN").format(v) });

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-5">
      <GlassSectionHeader
        icon={<Coins className="h-5 w-5" />}
        title={t("title")}
        subtitle={
          report
            ? t("splitRatioSubtitle", {
                collectorPercent: Math.round(
                  report.splitConfig.leadCollectorWeight * 100,
                ),
                closerPercent: Math.round(
                  report.splitConfig.orderCloserWeight * 100,
                ),
              })
            : t("subtitle")
        }
      />

      <GlassSurfaceCard>
        <div className="space-y-2.5">
          {(report?.agents ?? []).map((agent) => (
            <div
              key={agent.agentId}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/40 p-3.5 text-xs"
            >
              <div>
                <p className="font-bold">
                  {t("agentLabel", { id: agent.agentId.slice(0, 8) })}
                </p>
                <p className="text-muted-foreground">
                  {t("orderCounts", {
                    total: agent.attributedOrderCount,
                    reconciled: agent.reconciledOrderCount,
                    returned: agent.returnedOrderCount,
                  })}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <GlassBadge variant="secondary">
                  {t("badges.estimated", {
                    amount: fmt(agent.estimatedCommission),
                  })}
                </GlassBadge>
                <GlassBadge variant="danger">
                  {t("badges.returnedDeduction", {
                    amount: fmt(agent.returnedDeductionAmount),
                  })}
                </GlassBadge>
                <GlassBadge variant="success">
                  {t("badges.realized", {
                    amount: fmt(agent.realizedCommission),
                  })}
                </GlassBadge>
              </div>
            </div>
          ))}
        </div>
      </GlassSurfaceCard>
    </div>
  );
}

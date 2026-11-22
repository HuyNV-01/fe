"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { BarChart3, TrendingUp } from "lucide-react";
import {
  GlassBadge,
  GlassSectionHeader,
  GlassSurfaceCard,
  LiquidGlassCard,
} from "@/components/toolkit";
import { usePermissionStore } from "@/lib/stores/iam/use-permission-store";
import { useFinancePnLStore } from "@/lib/stores/finance-pnl/use-finance-pnl-store";

export default function PnlStatementPage() {
  const t = useTranslations("ProcurementFinance.PnlStatement");
  const activeShopId = usePermissionStore((s) => s.activeShopId);

  const pnl = useFinancePnLStore((s) => s.pnlStatement);
  const fetchPnlStatement = useFinancePnLStore((s) => s.fetchPnlStatement);

  useEffect(() => {
    if (activeShopId) fetchPnlStatement(activeShopId);
  }, [activeShopId, fetchPnlStatement]);

  const fmt = (val: number) =>
    t("currencyAmount", { amount: new Intl.NumberFormat("vi-VN").format(val) });

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-5">
      <GlassSectionHeader
        icon={<BarChart3 className="h-5 w-5" />}
        title={t("title")}
        subtitle={t("subtitle")}
        actions={
          pnl && (
            <div className="flex items-center gap-2">
              <GlassBadge variant="info">
                CIR Ads: {pnl.metrics.cirPercent}%
              </GlassBadge>
              <GlassBadge variant="warning">
                {t("badges.returnRate", {
                  percent: pnl.metrics.returnRatePercent,
                })}
              </GlassBadge>
              <GlassBadge
                variant={
                  pnl.pillar5RealizedNetProfit >= 0 ? "success" : "danger"
                }
              >
                {t("badges.netMargin", {
                  percent: pnl.metrics.netProfitMarginPercent,
                })}
              </GlassBadge>
            </div>
          )
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <LiquidGlassCard
          variant="secondary"
          opacity="30"
          rounded="2xl"
          className="p-4"
        >
          <p className="text-xs text-muted-foreground">
            {t("pillar1BookedGmv")}
          </p>
          <p className="text-xl font-extrabold mt-1">
            {fmt(pnl?.pillar1BookedGmv ?? 0)}
          </p>
        </LiquidGlassCard>
        <LiquidGlassCard
          variant="warning"
          opacity="20"
          rounded="2xl"
          className="p-4"
        >
          <p className="text-xs text-muted-foreground">
            {t("pillar2InTransitCod")}
          </p>
          <p className="text-xl font-extrabold mt-1">
            {fmt(pnl?.pillar2InTransitAndPendingCod ?? 0)}
          </p>
        </LiquidGlassCard>
        <LiquidGlassCard
          variant="info"
          opacity="20"
          rounded="2xl"
          className="p-4"
        >
          <p className="text-xs text-muted-foreground">
            {t("pillar3RealizedRevenue")}
          </p>
          <p className="text-xl font-extrabold mt-1">
            {fmt(pnl?.pillar3RealizedRevenue ?? 0)}
          </p>
        </LiquidGlassCard>
        <LiquidGlassCard
          variant={
            (pnl?.pillar5RealizedNetProfit ?? 0) >= 0 ? "success" : "danger"
          }
          opacity="20"
          rounded="2xl"
          className="p-4"
        >
          <p className="text-xs text-muted-foreground inline-flex items-center gap-1">
            <TrendingUp className="h-3.5 w-3.5" />
            {t("pillar5RealizedNetProfit")}
          </p>
          <p className="text-xl font-extrabold mt-1">
            {fmt(pnl?.pillar5RealizedNetProfit ?? 0)}
          </p>
        </LiquidGlassCard>
      </div>

      <GlassSurfaceCard
        header={
          <h3 className="text-sm font-bold">
            {t("pillar4CostBreakdownTitle")}
          </h3>
        }
      >
        <div className="space-y-2.5 text-sm">
          <div className="flex justify-between border-b border-border/30 pb-2">
            <span className="text-muted-foreground">{t("costs.cogs")}</span>
            <span className="font-semibold">
              {fmt(pnl?.pillar4CostBreakdown.cogsAmount ?? 0)}
            </span>
          </div>
          <div className="flex justify-between border-b border-border/30 pb-2">
            <span className="text-muted-foreground">
              {t("costs.shippingReturnLoss")}
            </span>
            <span className="font-semibold">
              {fmt(pnl?.pillar4CostBreakdown.shippingAndReturnLossAmount ?? 0)}
            </span>
          </div>
          <div className="flex justify-between border-b border-border/30 pb-2">
            <span className="text-muted-foreground">{t("costs.adSpend")}</span>
            <span className="font-semibold">
              {fmt(pnl?.pillar4CostBreakdown.adSpendAmount ?? 0)}
            </span>
          </div>
          <div className="flex justify-between border-b border-border/30 pb-2">
            <span className="text-muted-foreground">
              {t("costs.staffCommission")}
            </span>
            <span className="font-semibold">
              {fmt(pnl?.pillar4CostBreakdown.staffCommissionAmount ?? 0)}
            </span>
          </div>
          <div className="flex justify-between border-b border-border/30 pb-2">
            <span className="text-muted-foreground">
              {t("costs.operatingExpenses")}
            </span>
            <span className="font-semibold">
              {fmt(pnl?.pillar4CostBreakdown.operatingExpensesAmount ?? 0)}
            </span>
          </div>
          <div className="flex justify-between pt-1 text-base font-bold">
            <span>{t("costs.totalCosts")}</span>
            <span className="text-red-500">
              {fmt(pnl?.pillar4CostBreakdown.totalCostsAmount ?? 0)}
            </span>
          </div>
        </div>
      </GlassSurfaceCard>
    </div>
  );
}

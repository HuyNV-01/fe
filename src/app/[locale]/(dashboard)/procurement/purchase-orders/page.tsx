"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { PackageCheck, Plus, Truck } from "lucide-react";
import {
  ContentSelect,
  GlassBadge,
  GlassEmptyState,
  GlassModal,
  GlassSectionHeader,
  GlassSurfaceCard,
  ItemSelect,
  LiquidGlassInput,
  PatternButton,
  TriggerSelect,
} from "@/components/toolkit";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { usePermissionStore } from "@/lib/stores/iam/use-permission-store";
import { useFinancePnLStore } from "@/lib/stores/finance-pnl/use-finance-pnl-store";

export default function PurchaseOrdersPage() {
  const t = useTranslations("ProcurementFinance.PurchaseOrders");
  const activeShopId = usePermissionStore((s) => s.activeShopId);

  const suppliers = useFinancePnLStore((s) => s.suppliers);
  const purchaseOrders = useFinancePnLStore((s) => s.purchaseOrders);
  const isSubmitting = useFinancePnLStore((s) => s.isSubmitting);
  const fetchSuppliers = useFinancePnLStore((s) => s.fetchSuppliers);
  const fetchPurchaseOrders = useFinancePnLStore((s) => s.fetchPurchaseOrders);
  const createPurchaseOrder = useFinancePnLStore((s) => s.createPurchaseOrder);
  const receivePurchaseOrder = useFinancePnLStore(
    (s) => s.receivePurchaseOrder,
  );

  const [createOpen, setCreateOpen] = useState(false);
  const [supplierId, setSupplierId] = useState("");
  const [warehouseId, setWarehouseId] = useState("");
  const [allocationMethod, setAllocationMethod] = useState<
    "BY_VALUE" | "BY_WEIGHT"
  >("BY_VALUE");
  const [shippingCost, setShippingCost] = useState("2000000");
  const [otherCost, setOtherCost] = useState("0");
  const [variantId, setVariantId] = useState("");
  const [orderedQty, setOrderedQty] = useState("80");
  const [supplierUnitPrice, setSupplierUnitPrice] = useState("120000");

  useEffect(() => {
    if (activeShopId) {
      fetchSuppliers(activeShopId);
      fetchPurchaseOrders(activeShopId);
    }
  }, [activeShopId, fetchSuppliers, fetchPurchaseOrders]);

  const handleCreatePo = async () => {
    if (!activeShopId || !supplierId || !warehouseId || !variantId) return;
    await createPurchaseOrder(activeShopId, {
      supplierId,
      warehouseId,
      landedCostAllocationMethod: allocationMethod,
      shippingLandedCostAmount: Number(shippingCost || 0),
      otherLandedCostAmount: Number(otherCost || 0),
      items: [
        {
          variantId,
          orderedQty: Number(orderedQty || 1),
          supplierUnitPrice: Number(supplierUnitPrice || 0),
        },
      ],
    });
    setCreateOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-5">
      <GlassSectionHeader
        icon={<Truck className="h-5 w-5" />}
        title={t("title")}
        subtitle={t("subtitle")}
        actions={
          <PatternButton
            type="button"
            variant="solid"
            color="primary"
            size="sm"
            rounded="full"
            onClick={() => setCreateOpen(true)}
          >
            <Plus className="h-4 w-4 mr-1" />
            {t("createPo")}
          </PatternButton>
        }
      />

      {purchaseOrders.length === 0 ? (
        <GlassSurfaceCard>
          <GlassEmptyState
            icon={<Truck className="h-7 w-7" />}
            title={t("emptyTitle")}
            description={t("emptyDesc")}
          />
        </GlassSurfaceCard>
      ) : (
        <div className="space-y-3">
          {purchaseOrders.map((po) => (
            <GlassSurfaceCard
              key={po.id}
              header={
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold">
                      {po.poCode} — {po.supplierName}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {t("poMeta", {
                        warehouse: po.warehouseName,
                        method: po.landedCostAllocationMethod,
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <GlassBadge
                      variant={po.status === "COMPLETED" ? "success" : "info"}
                      size="sm"
                    >
                      {po.status}
                    </GlassBadge>
                    {po.status !== "COMPLETED" && po.status !== "CANCELLED" && (
                      <PatternButton
                        type="button"
                        variant="solid"
                        color="success"
                        size="sm"
                        rounded="full"
                        isLoading={isSubmitting}
                        onClick={() =>
                          activeShopId &&
                          receivePurchaseOrder(activeShopId, po.id, {
                            receivedItems: po.itemsJson.map((item) => ({
                              variantId: item.variantId,
                              receivedQty: Math.max(
                                0,
                                item.orderedQty - item.receivedQty,
                              ),
                            })),
                          })
                        }
                      >
                        <PackageCheck className="h-3.5 w-3.5 mr-1" />
                        {t("receiveAndRecalcMac")}
                      </PatternButton>
                    )}
                  </div>
                </div>
              }
            >
              <div className="space-y-1.5 text-xs">
                {po.itemsJson.map((line) => (
                  <div
                    key={line.variantId}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/40 px-3 py-2"
                  >
                    <span className="font-medium">
                      [{line.skuCode}] {line.variantName} ({line.receivedQty}/
                      {line.orderedQty})
                    </span>
                    <span className="text-muted-foreground">
                      {t("lineCostSummary", {
                        supplierPrice: new Intl.NumberFormat("vi-VN").format(
                          line.supplierUnitPrice,
                        ),
                        landedCost: new Intl.NumberFormat("vi-VN").format(
                          line.landedUnitCost,
                        ),
                      })}
                      {line.newMovingAverageCostSnapshot !== undefined
                        ? ` • ${t("lineNewMac", { mac: new Intl.NumberFormat("vi-VN").format(line.newMovingAverageCostSnapshot) })}`
                        : ""}
                    </span>
                  </div>
                ))}
              </div>
            </GlassSurfaceCard>
          ))}
        </div>
      )}

      <GlassModal
        open={createOpen}
        onOpenChange={setCreateOpen}
        title={t("createPo")}
        size="lg"
        footer={
          <>
            <PatternButton
              type="button"
              variant="ghost"
              size="sm"
              rounded="full"
              onClick={() => setCreateOpen(false)}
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
              onClick={handleCreatePo}
            >
              {t("save")}
            </PatternButton>
          </>
        }
      >
        <div className="space-y-3">
          <Select value={supplierId} onValueChange={setSupplierId}>
            <TriggerSelect placeholder={t("placeholders.selectSupplier")} />
            <ContentSelect>
              {suppliers.map((s) => (
                <ItemSelect key={s.id} value={s.id}>
                  {s.supplierCode} — {s.name}
                </ItemSelect>
              ))}
            </ContentSelect>
          </Select>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <LiquidGlassInput className="w-full h-10 overflow-hidden p-0">
              <Input
                value={warehouseId}
                onChange={(e) => setWarehouseId(e.target.value)}
                placeholder={t("placeholders.warehouseId")}
                className="h-full w-full bg-transparent! border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-3"
              />
            </LiquidGlassInput>
            <Select
              value={allocationMethod}
              onValueChange={(v) =>
                setAllocationMethod(v as "BY_VALUE" | "BY_WEIGHT")
              }
            >
              <TriggerSelect placeholder={t("placeholders.allocationMethod")} />
              <ContentSelect>
                <ItemSelect value="BY_VALUE">
                  {t("allocationMethods.byValue")}
                </ItemSelect>
                <ItemSelect value="BY_WEIGHT">
                  {t("allocationMethods.byWeight")}
                </ItemSelect>
              </ContentSelect>
            </Select>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <LiquidGlassInput className="w-full h-10 overflow-hidden p-0">
              <Input
                type="number"
                value={shippingCost}
                onChange={(e) => setShippingCost(e.target.value)}
                placeholder={t("placeholders.shippingCost")}
                className="h-full w-full bg-transparent! border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-3"
              />
            </LiquidGlassInput>
            <LiquidGlassInput className="w-full h-10 overflow-hidden p-0">
              <Input
                type="number"
                value={otherCost}
                onChange={(e) => setOtherCost(e.target.value)}
                placeholder={t("placeholders.otherCost")}
                className="h-full w-full bg-transparent! border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-3"
              />
            </LiquidGlassInput>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <LiquidGlassInput className="w-full h-10 overflow-hidden p-0">
              <Input
                value={variantId}
                onChange={(e) => setVariantId(e.target.value)}
                placeholder={t("placeholders.variantId")}
                className="h-full w-full bg-transparent! border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-3"
              />
            </LiquidGlassInput>
            <LiquidGlassInput className="w-full h-10 overflow-hidden p-0">
              <Input
                type="number"
                value={orderedQty}
                onChange={(e) => setOrderedQty(e.target.value)}
                placeholder={t("placeholders.orderedQty")}
                className="h-full w-full bg-transparent! border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-3"
              />
            </LiquidGlassInput>
            <LiquidGlassInput className="w-full h-10 overflow-hidden p-0">
              <Input
                type="number"
                value={supplierUnitPrice}
                onChange={(e) => setSupplierUnitPrice(e.target.value)}
                placeholder={t("placeholders.supplierUnitPrice")}
                className="h-full w-full bg-transparent! border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-3"
              />
            </LiquidGlassInput>
          </div>
        </div>
      </GlassModal>
    </div>
  );
}

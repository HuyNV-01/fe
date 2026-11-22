"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Building2, Eye, Plus } from "lucide-react";
import {
  GlassBadge,
  GlassEmptyState,
  GlassModal,
  GlassSectionHeader,
  GlassSheet,
  GlassSurfaceCard,
  LiquidGlassInput,
  PatternButton,
} from "@/components/toolkit";
import { Input } from "@/components/ui/input";
import { usePermissionStore } from "@/lib/stores/iam/use-permission-store";
import { useFinancePnLStore } from "@/lib/stores/finance-pnl/use-finance-pnl-store";
import type { ISupplier } from "@/types/procurement-finance";

export default function SuppliersPage() {
  const t = useTranslations("ProcurementFinance.Suppliers");
  const activeShopId = usePermissionStore((s) => s.activeShopId);

  const suppliers = useFinancePnLStore((s) => s.suppliers);
  const isSubmitting = useFinancePnLStore((s) => s.isSubmitting);
  const fetchSuppliers = useFinancePnLStore((s) => s.fetchSuppliers);
  const saveSupplier = useFinancePnLStore((s) => s.saveSupplier);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<ISupplier | null>(
    null,
  );
  const [supplierCode, setSupplierCode] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [bankAccountInfo, setBankAccountInfo] = useState("");

  useEffect(() => {
    if (activeShopId) fetchSuppliers(activeShopId);
  }, [activeShopId, fetchSuppliers]);

  const handleSave = async () => {
    if (!activeShopId || !supplierCode.trim() || !name.trim()) return;
    await saveSupplier(activeShopId, {
      supplierCode,
      name,
      phone: phone || undefined,
      bankAccountInfo: bankAccountInfo || undefined,
    });
    setSupplierCode("");
    setName("");
    setPhone("");
    setBankAccountInfo("");
    setModalOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-5">
      <GlassSectionHeader
        icon={<Building2 className="h-5 w-5" />}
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
            {t("addSupplier")}
          </PatternButton>
        }
      />

      {suppliers.length === 0 ? (
        <GlassSurfaceCard>
          <GlassEmptyState
            icon={<Building2 className="h-7 w-7" />}
            title={t("emptyTitle")}
            description={t("emptyDesc")}
          />
        </GlassSurfaceCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {suppliers.map((sup) => (
            <GlassSurfaceCard
              key={sup.id}
              header={
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold truncate">{sup.name}</h3>
                    <p className="text-xs text-muted-foreground">
                      {sup.supplierCode}
                    </p>
                  </div>
                  <GlassBadge
                    variant={
                      Number(sup.payableBalanceAmount) > 0
                        ? "warning"
                        : "success"
                    }
                    size="sm"
                  >
                    {t("payableBadge", {
                      amount: new Intl.NumberFormat("vi-VN").format(
                        Number(sup.payableBalanceAmount),
                      ),
                    })}
                  </GlassBadge>
                </div>
              }
              footer={
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    {t("totalPurchasedLabel", {
                      amount: new Intl.NumberFormat("vi-VN").format(
                        Number(sup.totalPurchasedAmount),
                      ),
                    })}
                  </span>
                  <PatternButton
                    type="button"
                    variant="ghost"
                    size="sm"
                    rounded="full"
                    onClick={() => setSelectedSupplier(sup)}
                  >
                    <Eye className="h-3.5 w-3.5 mr-1" />
                    {t("viewDebt")}
                  </PatternButton>
                </div>
              }
            >
              <p className="text-xs text-muted-foreground">
                {t("contactSummary", {
                  phone: sup.phone || "—",
                  bank: sup.bankAccountInfo || "—",
                })}
              </p>
            </GlassSurfaceCard>
          ))}
        </div>
      )}

      <GlassSheet
        open={Boolean(selectedSupplier)}
        onOpenChange={(open) => !open && setSelectedSupplier(null)}
        title={selectedSupplier?.name}
        description={t("supplierCodeLabel", {
          code: selectedSupplier?.supplierCode ?? "",
        })}
      >
        {selectedSupplier && (
          <div className="space-y-3 text-xs">
            <div className="rounded-xl border border-border/50 p-3 space-y-1">
              <p className="text-muted-foreground">{t("payableBalance")}</p>
              <p className="text-lg font-bold text-amber-600">
                {t("currencyAmount", {
                  amount: new Intl.NumberFormat("vi-VN").format(
                    Number(selectedSupplier.payableBalanceAmount),
                  ),
                })}
              </p>
            </div>
            <div className="rounded-xl border border-border/50 p-3 space-y-1">
              <p className="text-muted-foreground">{t("bankInfo")}</p>
              <p className="font-medium">
                {selectedSupplier.bankAccountInfo || t("notUpdated")}
              </p>
            </div>
          </div>
        )}
      </GlassSheet>

      <GlassModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={t("addSupplier")}
        size="md"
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
              onClick={handleSave}
            >
              {t("save")}
            </PatternButton>
          </>
        }
      >
        <div className="space-y-3">
          <LiquidGlassInput className="w-full h-10 overflow-hidden p-0">
            <Input
              value={supplierCode}
              onChange={(e) => setSupplierCode(e.target.value)}
              placeholder={t("placeholders.supplierCode")}
              className="h-full w-full bg-transparent! border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-3"
            />
          </LiquidGlassInput>
          <LiquidGlassInput className="w-full h-10 overflow-hidden p-0">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("placeholders.supplierName")}
              className="h-full w-full bg-transparent! border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-3"
            />
          </LiquidGlassInput>
          <LiquidGlassInput className="w-full h-10 overflow-hidden p-0">
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t("placeholders.phone")}
              className="h-full w-full bg-transparent! border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-3"
            />
          </LiquidGlassInput>
          <LiquidGlassInput className="w-full h-10 overflow-hidden p-0">
            <Input
              value={bankAccountInfo}
              onChange={(e) => setBankAccountInfo(e.target.value)}
              placeholder={t("placeholders.bankAccountInfo")}
              className="h-full w-full bg-transparent! border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-3"
            />
          </LiquidGlassInput>
        </div>
      </GlassModal>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowDownLeft, ArrowUpRight, Plus, Wallet } from "lucide-react";
import {
  ContentSelect,
  GlassBadge,
  GlassModal,
  GlassSectionHeader,
  GlassSurfaceCard,
  GlassTabs,
  ItemSelect,
  LiquidGlassCard,
  LiquidGlassInput,
  PatternButton,
  TriggerSelect,
} from "@/components/toolkit";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { usePermissionStore } from "@/lib/stores/iam/use-permission-store";
import { useFinancePnLStore } from "@/lib/stores/finance-pnl/use-finance-pnl-store";

type CashbookTab = "CASHBOOK" | "AR_AP_DEBT";

export default function CashbookPage() {
  const t = useTranslations("ProcurementFinance.Cashbook");
  const activeShopId = usePermissionStore((s) => s.activeShopId);

  const cashbookSummary = useFinancePnLStore((s) => s.cashbookSummary);
  const debtLedger = useFinancePnLStore((s) => s.debtLedger);
  const isSubmitting = useFinancePnLStore((s) => s.isSubmitting);
  const fetchCashbookAndDebt = useFinancePnLStore(
    (s) => s.fetchCashbookAndDebt,
  );
  const createCashbookTx = useFinancePnLStore((s) => s.createCashbookTx);

  const [tab, setTab] = useState<CashbookTab>("CASHBOOK");
  const [modalOpen, setModalOpen] = useState(false);
  const [txType, setTxType] = useState<"RECEIPT_IN" | "PAYMENT_OUT">(
    "PAYMENT_OUT",
  );
  const [category, setCategory] = useState("OPERATING_EXPENSE");
  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "BANK_TRANSFER">(
    "BANK_TRANSFER",
  );
  const [amount, setAmount] = useState("");
  const [counterpartyName, setCounterpartyName] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (activeShopId) fetchCashbookAndDebt(activeShopId);
  }, [activeShopId, fetchCashbookAndDebt]);

  const handleSaveTx = async () => {
    if (!activeShopId || !Number(amount)) return;
    await createCashbookTx(activeShopId, {
      transactionType: txType,
      category,
      paymentMethod,
      amount: Number(amount),
      counterpartyName: counterpartyName || undefined,
      note: note || undefined,
    });
    setAmount("");
    setNote("");
    setModalOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-5">
      <GlassSectionHeader
        icon={<Wallet className="h-5 w-5" />}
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
            {t("createVoucher")}
          </PatternButton>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <LiquidGlassCard
          variant="primary"
          opacity="20"
          rounded="2xl"
          className="p-4"
        >
          <p className="text-xs text-muted-foreground">{t("currentBalance")}</p>
          <p className="text-xl font-extrabold mt-1">
            {t("currencyAmount", {
              amount: new Intl.NumberFormat("vi-VN").format(
                cashbookSummary.currentBalance,
              ),
            })}
          </p>
        </LiquidGlassCard>
        <LiquidGlassCard
          variant="success"
          opacity="20"
          rounded="2xl"
          className="p-4"
        >
          <p className="text-xs text-muted-foreground">{t("totalReceipts")}</p>
          <p className="text-xl font-extrabold text-emerald-600 mt-1">
            +
            {t("currencyAmount", {
              amount: new Intl.NumberFormat("vi-VN").format(
                cashbookSummary.totalReceiptsIn,
              ),
            })}
          </p>
        </LiquidGlassCard>
        <LiquidGlassCard
          variant="danger"
          opacity="20"
          rounded="2xl"
          className="p-4"
        >
          <p className="text-xs text-muted-foreground">{t("totalPayments")}</p>
          <p className="text-xl font-extrabold text-red-500 mt-1">
            -
            {t("currencyAmount", {
              amount: new Intl.NumberFormat("vi-VN").format(
                cashbookSummary.totalPaymentsOut,
              ),
            })}
          </p>
        </LiquidGlassCard>
      </div>

      <GlassTabs
        value={tab}
        onValueChange={setTab}
        items={[
          {
            key: "CASHBOOK",
            label: t("tabs.cashbook"),
            badge: cashbookSummary.transactions.length,
          },
          { key: "AR_AP_DEBT", label: t("tabs.debtLedger") },
        ]}
      />

      {tab === "CASHBOOK" ? (
        <GlassSurfaceCard>
          <div className="space-y-2">
            {cashbookSummary.transactions.map((tx) => (
              <div
                key={tx.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/40 p-3 text-xs"
              >
                <div className="flex items-center gap-2.5">
                  {tx.transactionType === "RECEIPT_IN" ? (
                    <ArrowDownLeft className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <ArrowUpRight className="h-4 w-4 text-red-500" />
                  )}
                  <div>
                    <p className="font-bold">
                      {tx.voucherCode} • {tx.category}
                      {tx.isAutoGenerated && (
                        <GlassBadge variant="info" size="sm" className="ml-2">
                          Auto
                        </GlassBadge>
                      )}
                    </p>
                    <p className="text-muted-foreground">
                      {tx.counterpartyName || "—"} •{" "}
                      {tx.note || tx.paymentMethod}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p
                    className={`font-bold ${
                      tx.transactionType === "RECEIPT_IN"
                        ? "text-emerald-600"
                        : "text-red-500"
                    }`}
                  >
                    {tx.transactionType === "RECEIPT_IN" ? "+" : "-"}
                    {t("currencyAmount", {
                      amount: new Intl.NumberFormat("vi-VN").format(
                        Number(tx.amount),
                      ),
                    })}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {t("balanceAfterLabel", {
                      amount: new Intl.NumberFormat("vi-VN").format(
                        Number(tx.balanceAfter),
                      ),
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </GlassSurfaceCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <GlassSurfaceCard
            header={
              <h3 className="text-sm font-bold">
                {t("arCarrierHeader", {
                  amount: new Intl.NumberFormat("vi-VN").format(
                    debtLedger?.totalCarrierCodReceivable ?? 0,
                  ),
                })}
              </h3>
            }
          >
            <div className="space-y-2 text-xs">
              {(debtLedger?.carrierReceivables ?? []).map((row) => (
                <div
                  key={row.carrierCode}
                  className="flex justify-between rounded-lg border border-border/40 p-2.5"
                >
                  <span className="font-semibold">
                    {t("carrierOrderCount", {
                      carrier: row.carrierCode,
                      count: row.orderCount,
                    })}
                  </span>
                  <span className="font-bold text-primary">
                    {t("currencyAmount", {
                      amount: new Intl.NumberFormat("vi-VN").format(
                        row.codReceivableAmount,
                      ),
                    })}
                  </span>
                </div>
              ))}
            </div>
          </GlassSurfaceCard>

          <GlassSurfaceCard
            header={
              <h3 className="text-sm font-bold">
                {t("apSupplierHeader", {
                  amount: new Intl.NumberFormat("vi-VN").format(
                    debtLedger?.totalSupplierPayable ?? 0,
                  ),
                })}
              </h3>
            }
          >
            <div className="space-y-2 text-xs">
              {(debtLedger?.supplierPayables ?? []).map((row) => (
                <div
                  key={row.supplierId}
                  className="flex justify-between rounded-lg border border-border/40 p-2.5"
                >
                  <span className="font-semibold">
                    {row.supplierCode} — {row.supplierName}
                  </span>
                  <span className="font-bold text-amber-600">
                    {t("currencyAmount", {
                      amount: new Intl.NumberFormat("vi-VN").format(
                        row.payableBalanceAmount,
                      ),
                    })}
                  </span>
                </div>
              ))}
            </div>
          </GlassSurfaceCard>
        </div>
      )}

      <GlassModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={t("createVoucher")}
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
              onClick={handleSaveTx}
            >
              {t("save")}
            </PatternButton>
          </>
        }
      >
        <div className="space-y-3">
          <Select
            value={txType}
            onValueChange={(v) => setTxType(v as "RECEIPT_IN" | "PAYMENT_OUT")}
          >
            <TriggerSelect placeholder={t("placeholders.transactionType")} />
            <ContentSelect>
              <ItemSelect value="RECEIPT_IN">
                {t("voucherTypes.receiptIn")}
              </ItemSelect>
              <ItemSelect value="PAYMENT_OUT">
                {t("voucherTypes.paymentOut")}
              </ItemSelect>
            </ContentSelect>
          </Select>
          <Select value={category} onValueChange={setCategory}>
            <TriggerSelect placeholder={t("placeholders.category")} />
            <ContentSelect>
              <ItemSelect value="SUPPLIER_PAYMENT">
                {t("categories.supplierPayment")}
              </ItemSelect>
              <ItemSelect value="AD_SPEND">
                {t("categories.adSpend")}
              </ItemSelect>
              <ItemSelect value="SALARY_COMMISSION">
                {t("categories.salaryCommission")}
              </ItemSelect>
              <ItemSelect value="PACKAGING_COST">
                {t("categories.packagingCost")}
              </ItemSelect>
              <ItemSelect value="OPERATING_EXPENSE">
                {t("categories.operatingExpense")}
              </ItemSelect>
              <ItemSelect value="OTHER_INCOME">
                {t("categories.otherIncome")}
              </ItemSelect>
            </ContentSelect>
          </Select>
          <Select
            value={paymentMethod}
            onValueChange={(v) =>
              setPaymentMethod(v as "CASH" | "BANK_TRANSFER")
            }
          >
            <TriggerSelect placeholder={t("placeholders.paymentMethod")} />
            <ContentSelect>
              <ItemSelect value="BANK_TRANSFER">
                {t("paymentMethods.bankTransfer")}
              </ItemSelect>
              <ItemSelect value="CASH">{t("paymentMethods.cash")}</ItemSelect>
            </ContentSelect>
          </Select>
          <LiquidGlassInput className="w-full h-10 overflow-hidden p-0">
            <Input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder={t("placeholders.amount")}
              className="h-full w-full bg-transparent! border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-3"
            />
          </LiquidGlassInput>
          <LiquidGlassInput className="w-full h-10 overflow-hidden p-0">
            <Input
              value={counterpartyName}
              onChange={(e) => setCounterpartyName(e.target.value)}
              placeholder={t("placeholders.counterpartyName")}
              className="h-full w-full bg-transparent! border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-3"
            />
          </LiquidGlassInput>
          <LiquidGlassInput className="w-full h-10 overflow-hidden p-0">
            <Input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t("placeholders.note")}
              className="h-full w-full bg-transparent! border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-3"
            />
          </LiquidGlassInput>
        </div>
      </GlassModal>
    </div>
  );
}

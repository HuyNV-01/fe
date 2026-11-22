import { toast } from "sonner";
import { tStore } from "@/i18n/translate-store";
import { createPersistedStore } from "../create-persisted-store";
import {
  createCashbookTxApi,
  createPurchaseOrderApi,
  getDebtLedgerApi,
  getPnlStatementApi,
  getWorkforceCommissionsApi,
  getWorkforcePerformanceApi,
  listCashbookApi,
  listPurchaseOrdersApi,
  listSuppliersApi,
  receivePurchaseOrderApi,
  upsertAdSpendApi,
  upsertSupplierApi,
} from "./api";
import type {
  IArApDebtLedger,
  ICashbookTransaction,
  IFivePillarPnlStatement,
  IPurchaseOrder,
  ISupplier,
  IWorkforceCommissionReport,
  IWorkforceSlaRow,
} from "@/types/procurement-finance";

export interface FinancePnLState {
  suppliers: ISupplier[];
  purchaseOrders: IPurchaseOrder[];
  cashbookSummary: {
    currentBalance: number;
    totalReceiptsIn: number;
    totalPaymentsOut: number;
    transactions: ICashbookTransaction[];
  };
  debtLedger: IArApDebtLedger | null;
  pnlStatement: IFivePillarPnlStatement | null;
  commissionReport: IWorkforceCommissionReport | null;
  workforceSla: IWorkforceSlaRow[];
  isLoading: boolean;
  isSubmitting: boolean;

  fetchSuppliers: (shopId: string) => Promise<void>;
  saveSupplier: (
    shopId: string,
    body: Parameters<typeof upsertSupplierApi>[1],
  ) => Promise<void>;
  fetchPurchaseOrders: (shopId: string) => Promise<void>;
  createPurchaseOrder: (
    shopId: string,
    body: Parameters<typeof createPurchaseOrderApi>[1],
  ) => Promise<void>;
  receivePurchaseOrder: (
    shopId: string,
    poId: string,
    body: Parameters<typeof receivePurchaseOrderApi>[2],
  ) => Promise<void>;
  fetchCashbookAndDebt: (
    shopId: string,
    txType?: "RECEIPT_IN" | "PAYMENT_OUT",
  ) => Promise<void>;
  createCashbookTx: (
    shopId: string,
    body: Parameters<typeof createCashbookTxApi>[1],
  ) => Promise<void>;
  fetchPnlStatement: (
    shopId: string,
    fromDate?: string,
    toDate?: string,
  ) => Promise<void>;
  recordAdSpend: (
    shopId: string,
    body: Parameters<typeof upsertAdSpendApi>[1],
  ) => Promise<void>;
  fetchWorkforceAnalytics: (
    shopId: string,
    fromDate?: string,
    toDate?: string,
  ) => Promise<void>;
}

export const useFinancePnLStore = createPersistedStore<FinancePnLState>(
  (set, get) => ({
    suppliers: [],
    purchaseOrders: [],
    cashbookSummary: {
      currentBalance: 0,
      totalReceiptsIn: 0,
      totalPaymentsOut: 0,
      transactions: [],
    },
    debtLedger: null,
    pnlStatement: null,
    commissionReport: null,
    workforceSla: [],
    isLoading: false,
    isSubmitting: false,

    fetchSuppliers: async (shopId) => {
      const res = await listSuppliersApi(shopId);
      set((s) => {
        s.suppliers = res.data?.data ?? [];
      });
    },

    saveSupplier: async (shopId, body) => {
      set((s) => {
        s.isSubmitting = true;
      });
      try {
        await upsertSupplierApi(shopId, body);
        await get().fetchSuppliers(shopId);
        toast.success(tStore("ProcurementFinance.toasts.supplierSaved"));
      } finally {
        set((s) => {
          s.isSubmitting = false;
        });
      }
    },

    fetchPurchaseOrders: async (shopId) => {
      const res = await listPurchaseOrdersApi(shopId);
      set((s) => {
        s.purchaseOrders = res.data?.data ?? [];
      });
    },

    createPurchaseOrder: async (shopId, body) => {
      set((s) => {
        s.isSubmitting = true;
      });
      try {
        await createPurchaseOrderApi(shopId, body);
        await get().fetchPurchaseOrders(shopId);
        toast.success(tStore("ProcurementFinance.toasts.poCreated"));
      } finally {
        set((s) => {
          s.isSubmitting = false;
        });
      }
    },

    receivePurchaseOrder: async (shopId, poId, body) => {
      set((s) => {
        s.isSubmitting = true;
      });
      try {
        await receivePurchaseOrderApi(shopId, poId, body);
        await Promise.all([
          get().fetchPurchaseOrders(shopId),
          get().fetchSuppliers(shopId),
        ]);
        toast.success(tStore("ProcurementFinance.toasts.poReceivedMac"));
      } finally {
        set((s) => {
          s.isSubmitting = false;
        });
      }
    },

    fetchCashbookAndDebt: async (shopId, txType) => {
      set((s) => {
        s.isLoading = true;
      });
      try {
        const [cbRes, debtRes] = await Promise.all([
          listCashbookApi(shopId, txType),
          getDebtLedgerApi(shopId),
        ]);
        set((s) => {
          s.cashbookSummary = cbRes.data?.data ?? {
            currentBalance: 0,
            totalReceiptsIn: 0,
            totalPaymentsOut: 0,
            transactions: [],
          };
          s.debtLedger = debtRes.data?.data ?? null;
        });
      } finally {
        set((s) => {
          s.isLoading = false;
        });
      }
    },

    createCashbookTx: async (shopId, body) => {
      set((s) => {
        s.isSubmitting = true;
      });
      try {
        await createCashbookTxApi(shopId, body);
        await get().fetchCashbookAndDebt(shopId);
        toast.success(tStore("ProcurementFinance.toasts.cashbookRecorded"));
      } finally {
        set((s) => {
          s.isSubmitting = false;
        });
      }
    },

    fetchPnlStatement: async (shopId, fromDate, toDate) => {
      set((s) => {
        s.isLoading = true;
      });
      try {
        const res = await getPnlStatementApi(shopId, { fromDate, toDate });
        set((s) => {
          s.pnlStatement = res.data?.data ?? null;
        });
      } finally {
        set((s) => {
          s.isLoading = false;
        });
      }
    },

    recordAdSpend: async (shopId, body) => {
      set((s) => {
        s.isSubmitting = true;
      });
      try {
        await upsertAdSpendApi(shopId, body);
        await get().fetchPnlStatement(shopId);
        toast.success(tStore("ProcurementFinance.toasts.adSpendSynced"));
      } finally {
        set((s) => {
          s.isSubmitting = false;
        });
      }
    },

    fetchWorkforceAnalytics: async (shopId, fromDate, toDate) => {
      set((s) => {
        s.isLoading = true;
      });
      try {
        const [commRes, slaRes] = await Promise.all([
          getWorkforceCommissionsApi(shopId, { fromDate, toDate }),
          getWorkforcePerformanceApi(shopId, { fromDate, toDate }),
        ]);
        set((s) => {
          s.commissionReport = commRes.data?.data ?? null;
          s.workforceSla = slaRes.data?.data ?? [];
        });
      } finally {
        set((s) => {
          s.isLoading = false;
        });
      }
    },
  }),
  "finance-pnl-storage",
  {
    partialize: () =>
      ({}) as FinancePnLState & {
        _hasHydrated: boolean;
        setHasHydrated: (s: boolean) => void;
      },
  },
);

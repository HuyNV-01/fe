import apiClient from "@/lib/http/axios-client";

export const listSuppliersApi = (shopId: string) =>
  apiClient.get(`/procurement-finance/${shopId}/suppliers`);

export const upsertSupplierApi = (
  shopId: string,
  body: {
    supplierId?: string;
    supplierCode: string;
    name: string;
    contactName?: string;
    phone?: string;
    email?: string;
    address?: string;
    taxCode?: string;
    bankAccountInfo?: string;
    note?: string;
  },
) => apiClient.post(`/procurement-finance/${shopId}/suppliers`, body);

export const listPurchaseOrdersApi = (shopId: string) =>
  apiClient.get(`/procurement-finance/${shopId}/purchase-orders`);

export const createPurchaseOrderApi = (
  shopId: string,
  body: {
    supplierId: string;
    warehouseId: string;
    landedCostAllocationMethod: "BY_VALUE" | "BY_WEIGHT";
    shippingLandedCostAmount: number;
    otherLandedCostAmount: number;
    items: Array<{
      variantId: string;
      orderedQty: number;
      supplierUnitPrice: number;
    }>;
    note?: string;
  },
) => apiClient.post(`/procurement-finance/${shopId}/purchase-orders`, body);

export const receivePurchaseOrderApi = (
  shopId: string,
  poId: string,
  body: {
    receivedItems: Array<{ variantId: string; receivedQty: number }>;
    note?: string;
  },
) =>
  apiClient.post(
    `/procurement-finance/${shopId}/purchase-orders/${poId}/receive`,
    body,
  );

export const listCashbookApi = (
  shopId: string,
  transactionType?: "RECEIPT_IN" | "PAYMENT_OUT",
) =>
  apiClient.get(`/procurement-finance/${shopId}/cashbook`, {
    params: transactionType ? { transactionType } : undefined,
  });

export const createCashbookTxApi = (
  shopId: string,
  body: {
    transactionType: "RECEIPT_IN" | "PAYMENT_OUT";
    category: string;
    paymentMethod:
      | "CASH"
      | "BANK_TRANSFER"
      | "VIETQR"
      | "CARRIER_COD_SETTLEMENT";
    amount: number;
    counterpartyName?: string;
    referenceType?: string;
    referenceId?: string;
    note?: string;
  },
) => apiClient.post(`/procurement-finance/${shopId}/cashbook`, body);

export const getDebtLedgerApi = (shopId: string) =>
  apiClient.get(`/procurement-finance/${shopId}/debt-ledger`);

export const getPnlStatementApi = (
  shopId: string,
  params?: { fromDate?: string; toDate?: string },
) => apiClient.get(`/procurement-finance/${shopId}/pnl-statement`, { params });

export const upsertAdSpendApi = (
  shopId: string,
  body: {
    platform: "META_ADS" | "TIKTOK_ADS" | "GOOGLE_ADS" | "SHOPEE_ADS";
    campaignId: string;
    campaignName: string;
    adId: string;
    spendDate: string;
    spendAmount: number;
    impressions?: number;
    clicks?: number;
    messagingConversationsStarted?: number;
  },
) => apiClient.post(`/procurement-finance/${shopId}/ad-spend`, body);

export const getWorkforceCommissionsApi = (
  shopId: string,
  params?: { fromDate?: string; toDate?: string },
) =>
  apiClient.get(`/procurement-finance/${shopId}/workforce/commissions`, {
    params,
  });

export const getWorkforcePerformanceApi = (
  shopId: string,
  params?: { fromDate?: string; toDate?: string },
) =>
  apiClient.get(`/procurement-finance/${shopId}/workforce/performance`, {
    params,
  });

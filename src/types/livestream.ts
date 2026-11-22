export interface ILivestreamSyntaxRule {
  syntaxCode: string;
  variantId: string;
  skuCode: string;
  productName: string;
  retailPrice: number;
  warehouseId: string;
  maxQtyPerComment: number;
  isPinnedActive: boolean;
}

export interface ILivestreamSession {
  id: string;
  shopId: string;
  channelIntegrationId: string;
  externalLiveVideoId: string;
  title: string;
  defaultWarehouseId: string;
  status: "SCHEDULED" | "LIVE" | "PAUSED" | "ENDED";
  autoHidePhoneComments: boolean;
  autoPrintK80OnSyntaxMatch: boolean;
  autoSendPrivateConfirmInbox: boolean;
  pinnedSyntaxRulesJson: ILivestreamSyntaxRule[];
  nextPrintSequenceNo: number;
  totalCommentsHarvested: number;
  totalHiddenPhoneComments: number;
  totalCartsCreated: number;
  luckyWheelWinnersJson: Array<{
    wonAt: string;
    externalUserId: string;
    customerName: string;
    commentText: string;
    giftVariantId: string | null;
    giftName: string;
  }> | null;
}

export interface ILivestreamSessionCart {
  id: string;
  sessionId: string;
  externalUserId: string;
  customerName: string;
  customerPhoneMasked: string;
  itemsJson: Array<{
    variantId: string;
    skuCode: string;
    syntaxCode: string;
    variantName: string;
    unitPrice: number;
    quantity: number;
    isLuckyWheelGift: boolean;
    commentText: string;
    printSequenceNo: number;
    addedAt: string;
  }>;
  subtotalAmount: number;
  status: "OPEN" | "CONVERTED_TO_ORDER" | "CANCELLED";
  convertedOrderId: string | null;
}

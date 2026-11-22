"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  Gift,
  Printer,
  Radio,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
} from "lucide-react";
import {
  GlassBadge,
  GlassEmptyState,
  GlassModal,
  GlassSectionHeader,
  GlassSurfaceCard,
  LiquidGlassCard,
  LiquidGlassInput,
  PatternButton,
  ScrollArea,
  ScrollBar,
  Switch,
} from "@/components/toolkit";
import { Input } from "@/components/ui/input";
import { usePermissionStore } from "@/lib/stores/iam/use-permission-store";
import { useBotAutomationStore } from "@/lib/stores/bot-automation/use-bot-automation-store";
import { SOCKET_EVENTS } from "@/constant/socket-events";
import { SocketNamespaceEnum } from "@/common/enum";
import { socketService } from "@/services/socket/socket-client";
import { printThermalLabelHtml } from "@/utils/hooks/use-hardware-barcode-scanner";

export default function LivestreamConsolePage() {
  const t = useTranslations("LivestreamConsole");
  const activeShopId = usePermissionStore((s) => s.activeShopId);

  const sessions = useBotAutomationStore((s) => s.livestreamSessions);
  const carts = useBotAutomationStore((s) => s.activeLivestreamCarts);
  const liveCommentsFeed = useBotAutomationStore((s) => s.liveCommentsFeed);
  const fetchLivestreamSessions = useBotAutomationStore(
    (s) => s.fetchLivestreamSessions,
  );
  const fetchLivestreamCarts = useBotAutomationStore(
    (s) => s.fetchLivestreamCarts,
  );
  const ingestLiveComment = useBotAutomationStore((s) => s.ingestLiveComment);
  const spinLuckyWheel = useBotAutomationStore((s) => s.spinLuckyWheel);
  const convertLiveCart = useBotAutomationStore((s) => s.convertLiveCart);
  const appendLiveCommentEvent = useBotAutomationStore(
    (s) => s.appendLiveCommentEvent,
  );

  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [autoPrintEnabled, setAutoPrintEnabled] = useState(true);
  const [wheelModalOpen, setWheelModalOpen] = useState(false);
  const [wheelKeyword, setWheelKeyword] = useState(() =>
    t("defaults.wheelKeyword"),
  );
  const [wheelGiftName, setWheelGiftName] = useState(() =>
    t("defaults.wheelGiftName"),
  );
  const [winnerResult, setWinnerResult] = useState<{
    customerName: string;
    commentText: string;
  } | null>(null);

  const [testCustomerName, setTestCustomerName] = useState(() =>
    t("defaults.testCustomerName"),
  );
  const [testCommentText, setTestCommentText] = useState(() =>
    t("defaults.testCommentText"),
  );

  const activeSession =
    sessions.find((s) => s.id === activeSessionId) ?? sessions[0] ?? null;

  useEffect(() => {
    if (activeShopId) {
      fetchLivestreamSessions(activeShopId);
    }
  }, [activeShopId, fetchLivestreamSessions]);

  useEffect(() => {
    if (activeShopId && activeSession?.id) {
      fetchLivestreamCarts(activeShopId, activeSession.id);
    }
  }, [activeShopId, activeSession?.id, fetchLivestreamCarts]);

  // Lắng nghe sự kiện Socket Livestream thời gian thực & đẩy lệnh in nhiệt K80 < 1 giây
  useEffect(() => {
    const offCommentHarvested = socketService.on<
      (typeof liveCommentsFeed)[number]
    >(
      SocketNamespaceEnum.CHAT,
      SOCKET_EVENTS.LIVESTREAM.COMMENT_HARVESTED,
      (payload) => {
        appendLiveCommentEvent(payload);
      },
    );
    const offInstantThermalPrint = socketService.on<{ htmlTemplate?: string }>(
      SocketNamespaceEnum.CHAT,
      SOCKET_EVENTS.LIVESTREAM.INSTANT_THERMAL_PRINT_JOB,
      (payload) => {
        if (autoPrintEnabled && payload?.htmlTemplate) {
          printThermalLabelHtml(payload.htmlTemplate);
        }
      },
    );
    return () => {
      offCommentHarvested();
      offInstantThermalPrint();
    };
  }, [autoPrintEnabled, appendLiveCommentEvent]);

  const handleSpinWheel = async () => {
    if (!activeShopId || !activeSession) return;
    const res = await spinLuckyWheel(activeShopId, activeSession.id, {
      keywordFilter: wheelKeyword,
      giftName: wheelGiftName,
      eligibleCandidates: liveCommentsFeed.map((c) => ({
        externalUserId: c.externalUserId,
        customerName: c.customerName,
        commentText: c.commentText,
        hasSharedLivestream: true,
      })),
    });
    if (res?.winner) {
      setWinnerResult(res.winner);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-5">
      <GlassSectionHeader
        icon={<Radio className="h-5 w-5 text-red-500" />}
        title={t("title")}
        subtitle={t("subtitle")}
        actions={
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 rounded-full border border-border/50 px-3 py-1.5">
              <Printer className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs font-medium">{t("autoPrintK80")}</span>
              <Switch
                checked={autoPrintEnabled}
                onCheckedChange={setAutoPrintEnabled}
              />
            </div>
            <PatternButton
              type="button"
              variant="solid"
              color="primary"
              size="sm"
              rounded="full"
              onClick={() => setWheelModalOpen(true)}
            >
              <Gift className="h-4 w-4 mr-1" />
              {t("luckyWheel")}
            </PatternButton>
          </div>
        }
      />

      {!activeSession ? (
        <GlassSurfaceCard>
          <GlassEmptyState
            icon={<Radio className="h-7 w-7" />}
            title={t("emptySessionTitle")}
            description={t("emptySessionDesc")}
          />
        </GlassSurfaceCard>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <GlassSurfaceCard
            className="lg:col-span-5 space-y-3"
            header={
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold truncate">
                  {activeSession.title}
                </h3>
                <GlassBadge variant="danger" dot pulse>
                  {activeSession.status}
                </GlassBadge>
              </div>
            }
          >
            <div className="grid grid-cols-3 gap-2 text-center">
              <LiquidGlassCard
                variant="secondary"
                opacity="30"
                rounded="xl"
                className="p-2.5"
              >
                <p className="text-[11px] text-muted-foreground">
                  {t("stats.comments")}
                </p>
                <p className="text-base font-bold">
                  {activeSession.totalCommentsHarvested}
                </p>
              </LiquidGlassCard>
              <LiquidGlassCard
                variant="success"
                opacity="20"
                rounded="xl"
                className="p-2.5"
              >
                <p className="text-[11px] text-muted-foreground">
                  {t("stats.hiddenPhones")}
                </p>
                <p className="text-base font-bold">
                  {activeSession.totalHiddenPhoneComments}
                </p>
              </LiquidGlassCard>
              <LiquidGlassCard
                variant="primary"
                opacity="20"
                rounded="xl"
                className="p-2.5"
              >
                <p className="text-[11px] text-muted-foreground">
                  {t("stats.liveCarts")}
                </p>
                <p className="text-base font-bold">
                  {activeSession.totalCartsCreated}
                </p>
              </LiquidGlassCard>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2">
              <div className="sm:col-span-4">
                <LiquidGlassInput className="w-full h-10 overflow-hidden p-0">
                  <Input
                    value={testCustomerName}
                    onChange={(e) => setTestCustomerName(e.target.value)}
                    placeholder={t("placeholders.testCustomerName")}
                    className="h-full w-full bg-transparent! border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-3"
                  />
                </LiquidGlassInput>
              </div>
              <div className="sm:col-span-5">
                <LiquidGlassInput className="w-full h-10 overflow-hidden p-0">
                  <Input
                    value={testCommentText}
                    onChange={(e) => setTestCommentText(e.target.value)}
                    placeholder={t("placeholders.testCommentText")}
                    className="h-full w-full bg-transparent! border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-3"
                  />
                </LiquidGlassInput>
              </div>
              <div className="sm:col-span-3">
                <PatternButton
                  type="button"
                  variant="solid"
                  color="primary"
                  size="sm"
                  rounded="full"
                  className="w-full"
                  onClick={() =>
                    activeShopId &&
                    ingestLiveComment(activeShopId, activeSession.id, {
                      commentId: `cmt_${Date.now()}`,
                      externalUserId: `fb_${testCustomerName.replace(/\s+/g, "_").toLowerCase()}`,
                      customerName: testCustomerName,
                      commentText: testCommentText,
                      hasSharedLivestream: true,
                    })
                  }
                >
                  {t("simulateComment")}
                </PatternButton>
              </div>
            </div>

            <ScrollArea className="h-[340px] pr-2">
              <div className="space-y-2">
                {liveCommentsFeed.map((item) => (
                  <div
                    key={item.commentId}
                    className="rounded-xl border border-border/40 p-2.5 space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold">{item.customerName}</span>
                      <div className="flex items-center gap-1">
                        {item.hiddenPhoneQueued && (
                          <GlassBadge variant="success" size="sm">
                            <ShieldCheck className="h-3 w-3" />
                            {t("badges.hiddenPhoneFast")}
                          </GlassBadge>
                        )}
                        {item.matchedSyntaxCode && (
                          <GlassBadge variant="primary" size="sm">
                            {item.matchedSyntaxCode}
                          </GlassBadge>
                        )}
                      </div>
                    </div>
                    <p className="text-muted-foreground">{item.commentText}</p>
                  </div>
                ))}
              </div>
              <ScrollBar orientation="vertical" />
            </ScrollArea>
          </GlassSurfaceCard>

          <GlassSurfaceCard
            className="lg:col-span-7 space-y-3"
            header={
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold inline-flex items-center gap-1.5">
                  <ShoppingCart className="h-4 w-4 text-primary" />
                  {t("liveCartsTitle", { count: carts.length })}
                </h3>
                <span className="text-xs text-muted-foreground">
                  {t("nextPrintSequence", {
                    seq: activeSession.nextPrintSequenceNo,
                  })}
                </span>
              </div>
            }
          >
            <ScrollArea className="h-[460px] pr-2">
              <div className="space-y-3">
                {carts.map((cart) => (
                  <LiquidGlassCard
                    key={cart.id}
                    variant="frosted"
                    opacity="30"
                    rounded="xl"
                    className="p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold">
                          {cart.customerName}{" "}
                          <span className="text-xs font-normal text-muted-foreground">
                            ({cart.customerPhoneMasked || t("noPhoneYet")})
                          </span>
                        </p>
                        <p className="text-xs text-primary font-semibold">
                          {t("cartSubtotal", {
                            amount: new Intl.NumberFormat("vi-VN").format(
                              Number(cart.subtotalAmount),
                            ),
                          })}
                        </p>
                      </div>
                      {cart.status === "OPEN" ? (
                        <PatternButton
                          type="button"
                          variant="solid"
                          color="success"
                          size="sm"
                          rounded="full"
                          onClick={() =>
                            activeShopId &&
                            convertLiveCart(
                              activeShopId,
                              cart.id,
                              activeSession.id,
                            )
                          }
                        >
                          {t("convertToPosOrder")}
                        </PatternButton>
                      ) : (
                        <GlassBadge variant="success" size="sm">
                          {cart.status}
                        </GlassBadge>
                      )}
                    </div>
                    <div className="space-y-1">
                      {cart.itemsJson.map((line, idx) => (
                        <div
                          key={`${cart.id}_${idx}`}
                          className="flex items-center justify-between text-xs text-muted-foreground"
                        >
                          <span>
                            #{line.printSequenceNo} [{line.syntaxCode}]{" "}
                            {line.variantName} x{line.quantity}
                          </span>
                          <span className="font-medium text-foreground">
                            {t("currencyAmount", {
                              amount: new Intl.NumberFormat("vi-VN").format(
                                line.unitPrice * line.quantity,
                              ),
                            })}
                          </span>
                        </div>
                      ))}
                    </div>
                  </LiquidGlassCard>
                ))}
              </div>
              <ScrollBar orientation="vertical" />
            </ScrollArea>
          </GlassSurfaceCard>
        </div>
      )}

      <GlassModal
        open={wheelModalOpen}
        onOpenChange={setWheelModalOpen}
        title={t("luckyWheelModalTitle")}
        size="md"
        footer={
          <>
            <PatternButton
              type="button"
              variant="ghost"
              size="sm"
              rounded="full"
              onClick={() => setWheelModalOpen(false)}
            >
              {t("close")}
            </PatternButton>
            <PatternButton
              type="button"
              variant="solid"
              color="primary"
              size="sm"
              rounded="full"
              onClick={handleSpinWheel}
            >
              <Sparkles className="h-4 w-4 mr-1" />
              {t("spinNow")}
            </PatternButton>
          </>
        }
      >
        <div className="space-y-3">
          <LiquidGlassInput className="w-full h-10 overflow-hidden p-0">
            <Input
              value={wheelKeyword}
              onChange={(e) => setWheelKeyword(e.target.value)}
              placeholder={t("placeholders.wheelKeyword")}
              className="h-full w-full bg-transparent! border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-3"
            />
          </LiquidGlassInput>
          <LiquidGlassInput className="w-full h-10 overflow-hidden p-0">
            <Input
              value={wheelGiftName}
              onChange={(e) => setWheelGiftName(e.target.value)}
              placeholder={t("placeholders.wheelGiftName")}
              className="h-full w-full bg-transparent! border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-3"
            />
          </LiquidGlassInput>
          {winnerResult && (
            <LiquidGlassCard
              variant="success"
              opacity="30"
              rounded="xl"
              className="p-4 text-center space-y-1"
            >
              <p className="text-xs uppercase font-bold text-emerald-600">
                {t("luckyWheelWinnerBanner")}
              </p>
              <p className="text-lg font-extrabold">
                {winnerResult.customerName}
              </p>
              <p className="text-xs text-muted-foreground">
                &ldquo;{winnerResult.commentText}&rdquo;
              </p>
            </LiquidGlassCard>
          )}
        </div>
      </GlassModal>
    </div>
  );
}

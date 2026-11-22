"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { Bot, Check, Sparkles, X } from "lucide-react";
import {
  GlassBadge,
  LiquidGlassCard,
  PatternButton,
  TruncatedText,
} from "@/components/toolkit";
import { useBotAutomationStore } from "@/lib/stores/bot-automation/use-bot-automation-store";

interface AiCopilotDraftBarProps {
  conversationId: string;
  onAcceptDraft: (draftText: string) => void;
}

export function AiCopilotDraftBar({
  conversationId,
  onAcceptDraft,
}: AiCopilotDraftBarProps) {
  const t = useTranslations("AiAgentBridge.CopilotBar");
  const draft = useBotAutomationStore(
    (s) => s.copilotDraftByConversation[conversationId],
  );
  const clearCopilotDraft = useBotAutomationStore((s) => s.clearCopilotDraft);

  // Cho phép nhân viên nhấn phím Tab để duyệt nhanh câu trả lời AI Copilot trong 1 giây
  useEffect(() => {
    if (!draft) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Tab" && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        onAcceptDraft(draft.draftText);
        clearCopilotDraft(conversationId);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [draft, conversationId, onAcceptDraft, clearCopilotDraft]);

  if (!draft) return null;

  const confidencePercent = Math.round(draft.confidence * 100);

  return (
    <LiquidGlassCard
      variant={draft.escalatedToHuman ? "warning" : "accent"}
      opacity="30"
      blur="md"
      rounded="xl"
      className="mx-3 mb-2 p-3"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0 flex-1">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary shrink-0">
            <Bot className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-foreground inline-flex items-center gap-1">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                {t("title")}
              </span>
              <GlassBadge
                variant={confidencePercent >= 85 ? "success" : "warning"}
                size="sm"
              >
                {t("confidenceLabel", { percent: confidencePercent })}
              </GlassBadge>
              {draft.escalatedToHuman && (
                <GlassBadge variant="danger" size="sm">
                  {t("escalatedBadge")}
                </GlassBadge>
              )}
              {draft.usedTools.map((tool) => (
                <GlassBadge key={tool} variant="secondary" size="sm">
                  {tool}
                </GlassBadge>
              ))}
            </div>
            <TruncatedText
              text={draft.draftText}
              className="text-xs text-foreground/90 leading-relaxed line-clamp-2"
            />
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <PatternButton
            type="button"
            variant="solid"
            color="primary"
            size="sm"
            rounded="full"
            onClick={() => {
              onAcceptDraft(draft.draftText);
              clearCopilotDraft(conversationId);
            }}
          >
            <Check className="h-3.5 w-3.5 mr-1" />
            {t("acceptTabHint")}
          </PatternButton>
          <PatternButton
            type="button"
            variant="ghost"
            color="neutral"
            size="icon"
            rounded="full"
            onClick={() => clearCopilotDraft(conversationId)}
          >
            <X className="h-4 w-4" />
          </PatternButton>
        </div>
      </div>
    </LiquidGlassCard>
  );
}

import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Gift, RotateCcw, Share2, Smartphone } from "lucide-react";
import { buildPersonalizedUrl } from "../lib/shareUtils";
import { downloadCardAsPng } from "../lib/exportCardImage";
import type { CardThemeId, MessageVibeId } from "../lib/cardThemes";
import type { MelodyId } from "../lib/chimeAudio";
import { LuxuryCardVisual } from "./LuxuryCardVisual";
import { SharePanel } from "./SharePanel";

interface GreetingCardProps {
  senderName: string;
  recipientName?: string | null;
  themeId: CardThemeId;
  vibeId: MessageVibeId;
  songId: MelodyId;
  customMessage?: string;
  onCreateOwn: () => void;
  onReplayOpening: () => void;
}

export function GreetingCard({
  senderName,
  recipientName,
  themeId,
  vibeId,
  songId,
  customMessage = "",
  onCreateOwn,
  onReplayOpening,
}: GreetingCardProps) {
  const [showShare, setShowShare] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const shareSectionRef = useRef<HTMLDivElement | null>(null);

  const currentCardUrl = buildPersonalizedUrl(senderName, {
    to: recipientName ?? undefined,
    theme: themeId,
    vibe: vibeId,
    song: songId,
    customMessage,
  });

  const handleToggleShare = () => {
    setShowShare((prev) => {
      const next = !prev;
      if (next) {
        window.setTimeout(() => {
          shareSectionRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
          });
        }, 120);
      }
      return next;
    });
  };

  const handleDownloadStory = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      await downloadCardAsPng({
        senderName,
        recipientName,
        themeId,
        vibeId,
        customMessage,
        format: "story",
      });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <motion.article
      key={`greeting-${senderName}-${themeId}-${vibeId}`}
      initial={{ opacity: 0, scale: 0.9, y: 18 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: -12 }}
      transition={{ type: "spring", stiffness: 280, damping: 24 }}
      className="mx-auto flex w-full max-w-[460px] flex-col items-center gap-4"
    >
      {/* La carte joyeuse ouverte */}
      <LuxuryCardVisual
        senderName={senderName}
        recipientName={recipientName}
        themeId={themeId}
        vibeId={vibeId}
        customMessage={customMessage}
      />

      {/* Dock d'actions mobile-first */}
      <div className="fun-card w-full rounded-[24px] p-4 sm:p-5">
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={onCreateOwn}
            className="btn-fun-primary inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-6 py-3 font-display text-base font-bold tracking-wide focus:outline-none focus-visible:ring-4 focus-visible:ring-santa/35"
          >
            <Gift className="h-5 w-5" />
            <span>Créer ma propre carte 🎁</span>
          </button>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={handleToggleShare}
              aria-expanded={showShare}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-cocoa/10 bg-snow px-2.5 py-2 text-xs font-extrabold text-cocoa transition hover:border-santa/35 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-santa"
            >
              <Share2 className="h-3.5 w-3.5 text-santa" />
              <span>Partager</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadStory}
              disabled={downloading}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-cocoa/10 bg-snow px-2.5 py-2 text-xs font-extrabold text-cocoa transition hover:border-pink-400/40 active:scale-95 disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-santa"
            >
              <Smartphone className="h-3.5 w-3.5 text-pink-600" />
              <span>{downloading ? "Export…" : "Story"}</span>
            </button>

            <button
              type="button"
              onClick={onReplayOpening}
              className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border-2 border-cocoa/10 bg-snow px-2.5 py-2 text-xs font-extrabold text-cocoa-soft transition hover:border-cocoa/25 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-santa"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Cadeau</span>
            </button>
          </div>
        </div>

        <AnimatePresence>
          {showShare && (
            <motion.div
              ref={shareSectionRef}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="mt-4 border-t border-dashed border-cocoa/12 pt-4">
                <SharePanel
                  senderName={senderName}
                  recipientName={recipientName}
                  themeId={themeId}
                  vibeId={vibeId}
                  customMessage={customMessage}
                  shareUrl={currentCardUrl}
                  compact
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.article>
  );
}

import { motion } from "framer-motion";
import {
  CARD_THEMES,
  MESSAGE_VIBES,
  type CardThemeId,
  type MessageVibeId,
} from "../lib/cardThemes";

interface LuxuryCardVisualProps {
  senderName: string;
  recipientName?: string | null;
  themeId: CardThemeId;
  vibeId: MessageVibeId;
  customMessage?: string;
  compact?: boolean;
}

export function LuxuryCardVisual({
  senderName,
  recipientName,
  themeId,
  vibeId,
  customMessage = "",
  compact = false,
}: LuxuryCardVisualProps) {
  const theme = CARD_THEMES[themeId];
  const vibe = MESSAGE_VIBES[vibeId];

  const displaySender = senderName.trim() || "Ton prénom ici";
  const displayMessage = customMessage.trim() || vibe.body;
  const isPlaceholder = !senderName.trim();

  return (
    <motion.div
      layout
      style={{ borderColor: theme.cardBorder }}
      className="fun-card relative mx-auto w-full overflow-hidden rounded-[26px] border-2 bg-white"
    >
      {/* Bandeau festif coloré */}
      <div
        style={{ background: theme.bannerBg }}
        className={`relative overflow-hidden text-center text-white ${
          compact ? "px-4 pt-4 pb-5" : "px-5 pt-6 pb-7 sm:px-8 sm:pt-7 sm:pb-8"
        }`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3 left-6 h-2 w-2 rounded-full bg-white/35"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-7 right-10 h-2.5 w-2.5 rounded-full bg-white/30"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-4 left-12 h-1.5 w-1.5 rounded-full bg-white/40"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-6 bottom-5 h-2 w-2 rounded-full bg-white/25"
        />

        <motion.div
          key={`${themeId}-${vibeId}`}
          initial={{ scale: 0.75, rotate: -8 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 360, damping: 18 }}
          className={`inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-1.5 backdrop-blur-xs ${
            compact ? "text-2xl" : "text-3xl sm:text-4xl"
          }`}
        >
          <span role="img" aria-hidden="true">
            {theme.emoji}
          </span>
          <span role="img" aria-hidden="true">
            {vibe.emoji}
          </span>
        </motion.div>

        <p className="mt-2 text-[11px] font-extrabold tracking-[0.16em] text-white/90 uppercase">
          Noël 2026 • Carte Surprise
        </p>
      </div>

      {/* Fine bande sucre d'orge */}
      <div aria-hidden="true" className="candy-stripe h-1.5 w-full opacity-90" />

      {/* Corps blanc lumineux de la carte + filigrane discret "Joyeux Noël" */}
      <div
        className={`relative flex flex-col items-center overflow-hidden text-center ${
          compact ? "px-5 py-5" : "px-6 py-6 sm:px-8 sm:py-8"
        }`}
      >
        {/* Filigrane diagonal discret sur la carte */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none"
        >
          <span
            style={{ color: theme.titleColor }}
            className="font-display -rotate-18 text-[44px] font-bold tracking-[0.14em] whitespace-nowrap uppercase opacity-[0.045] sm:text-[54px]"
          >
            Joyeux Noël
          </span>
        </div>

        {/* Destinataire */}
        {recipientName && recipientName.trim().length > 0 && (
          <span
            style={{ backgroundColor: theme.pillBg, color: theme.pillText }}
            className="relative z-10 mb-2.5 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-extrabold"
          >
            <span>🎁</span>
            <span>Pour {recipientName.trim()}</span>
          </span>
        )}

        {/* Gros titre joyeux */}
        <h2
          style={{ color: theme.titleColor }}
          className={`font-display relative z-10 font-bold tracking-tight ${
            compact
              ? "text-[30px] leading-tight sm:text-[36px]"
              : "text-[34px] leading-tight sm:text-[44px]"
          }`}
        >
          {vibe.headline}
        </h2>

        {/* Message fun & chaleureux (ou texte personnalisé) */}
        <p
          className={`relative z-10 mt-3 max-w-[36ch] font-semibold text-cocoa/90 ${
            compact
              ? "text-[14px] leading-[1.6] sm:text-[15px]"
              : "text-[15.5px] leading-[1.65] sm:text-[17px]"
          }`}
        >
          {displayMessage}
        </p>

        {/* Bloc signature */}
        <div
          className={`relative z-10 flex w-full flex-col items-center border-t border-dashed border-cocoa/12 ${
            compact ? "mt-4 pt-3.5" : "mt-6 pt-5"
          }`}
        >
          <span className="text-[11px] font-bold tracking-wide text-cocoa-soft">
            {vibe.signoff}
          </span>
          <p
            style={{ color: theme.titleColor }}
            className={`font-display mt-0.5 font-bold transition-opacity duration-200 ${
              compact ? "text-xl sm:text-2xl" : "text-2xl sm:text-[30px]"
            } ${isPlaceholder ? "opacity-35" : "opacity-100"}`}
          >
            {displaySender} ✨
          </p>
        </div>
      </div>
    </motion.div>
  );
}

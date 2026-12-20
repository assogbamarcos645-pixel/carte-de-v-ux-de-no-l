import { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Gift,
  RotateCcw,
  Share2,
  Sparkles,
  Star,
} from "lucide-react";
import {
  buildPersonalizedUrl,
  CHRISTMAS_MESSAGE,
} from "../lib/shareUtils";
import { SharePanel } from "./SharePanel";

interface GreetingCardProps {
  senderName: string;
  onCreateOwn: () => void;
  onReplayOpening: () => void;
}

export function GreetingCard({
  senderName,
  onCreateOwn,
  onReplayOpening,
}: GreetingCardProps) {
  const [showShare, setShowShare] = useState(false);
  const shareSectionRef = useRef<HTMLDivElement | null>(null);
  const currentCardUrl = buildPersonalizedUrl(senderName);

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

  return (
    <motion.article
      key={`greeting-${senderName}`}
      initial={{ opacity: 0, y: 26, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -16, scale: 0.98 }}
      transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
      className="glass-luxury relative w-full max-w-[560px] overflow-hidden rounded-[30px] p-6 sm:p-10"
    >
      {/* Coins filigranes dorés */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-4 left-4 h-6 w-6 rounded-tl-lg border-t border-l border-gold/55"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-4 right-4 h-6 w-6 rounded-tr-lg border-t border-r border-gold/55"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 left-4 h-6 w-6 rounded-bl-lg border-b border-l border-gold/55"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 right-4 h-6 w-6 rounded-br-lg border-b border-r border-gold/55"
      />

      {/* Lueur ambiante chaleureuse */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-gold/16 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-20 h-56 w-56 rounded-full bg-crimson/20 blur-3xl"
      />

      <div className="relative z-10 flex flex-col items-center text-center">
        {/* Étoile ornementale */}
        <motion.div
          initial={{ scale: 0.6, opacity: 0, rotate: -18 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-gold/50 bg-[radial-gradient(circle_at_30%_30%,rgba(245,223,158,0.28),rgba(158,27,44,0.22))] shadow-[0_0_28px_rgba(230,195,115,0.28)]"
        >
          <Star className="h-6 w-6 fill-gold-bright text-gold-bright" />
        </motion.div>

        {/* Titre principal */}
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.18 }}
          className="font-script text-gold-gradient inline-block px-7 pt-1 pb-2 text-[48px] leading-[1.12] sm:px-9 sm:text-[64px]"
        >
          Joyeux Noël !
        </motion.h1>

        {/* Attribution personnalisée */}
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.28 }}
          className="mt-3 max-w-md font-display text-lg font-medium leading-snug text-ivory sm:text-[22px]"
        >
          Un merveilleux vœu de la part de{" "}
          <span className="font-bold text-gold-bright">{senderName}</span>{" "}
          <span aria-hidden="true">❤️</span>
        </motion.p>

        {/* Séparateur doré */}
        <motion.div
          initial={{ scaleX: 0.2, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.36 }}
          className="my-6 flex w-full max-w-[260px] items-center gap-3"
        >
          <span className="gold-hairline flex-1" />
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-gold" />
          <span className="gold-hairline flex-1" />
        </motion.div>

        {/* Message unique */}
        <motion.blockquote
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.44 }}
          className="rounded-2xl border border-gold/22 bg-white/[0.045] px-5 py-6 sm:px-7 sm:py-7"
        >
          <p className="font-display text-[17px] leading-[1.72] text-ivory/95 sm:text-[19px]">
            {CHRISTMAS_MESSAGE}
          </p>
        </motion.blockquote>

        {/* Actions principales */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.58 }}
          className="mt-7 flex w-full flex-col gap-3"
        >
          <button
            type="button"
            onClick={onCreateOwn}
            className="btn-gold inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl px-6 py-3.5 text-[15px] font-bold tracking-wide focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-bright focus-visible:ring-offset-2 focus-visible:ring-offset-midnight"
          >
            <Gift className="h-4.5 w-4.5" />
            <span>Créer mon propre lien</span>
          </button>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={handleToggleShare}
              aria-expanded={showShare}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gold/30 bg-white/[0.05] px-4 py-2 text-xs font-medium text-ivory/90 transition hover:border-gold/60 hover:bg-gold/12 hover:text-gold-bright focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <Share2 className="h-3.5 w-3.5 text-gold" />
              <span>{showShare ? "Masquer le partage" : "Partager ce vœu"}</span>
            </button>

            <button
              type="button"
              onClick={onReplayOpening}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-ivory/78 transition hover:border-gold/40 hover:text-gold-bright focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Revoir l'ouverture</span>
            </button>
          </div>

          {showShare && (
            <div
              ref={shareSectionRef}
              className="mt-2 w-full border-t border-gold/20 pt-4 text-left"
            >
              <SharePanel
                senderName={senderName}
                shareUrl={currentCardUrl}
                compact
              />
            </div>
          )}
        </motion.div>
      </div>
    </motion.article>
  );
}

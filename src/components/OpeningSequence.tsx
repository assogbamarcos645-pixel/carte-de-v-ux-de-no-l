import { useState } from "react";
import { motion } from "framer-motion";
import { CARD_THEMES, type CardThemeId } from "../lib/cardThemes";

interface OpeningSequenceProps {
  senderName: string;
  recipientName?: string | null;
  themeId: CardThemeId;
  onComplete: () => void;
  onBurst: () => void;
  onEnsureAudio: () => void;
}

type Stage = "closed" | "popping";

export function OpeningSequence({
  senderName,
  recipientName,
  themeId,
  onComplete,
  onBurst,
  onEnsureAudio,
}: OpeningSequenceProps) {
  const [stage, setStage] = useState<Stage>("closed");
  const theme = CARD_THEMES[themeId];

  const handleOpenGift = () => {
    if (stage !== "closed") return;
    onEnsureAudio();
    setStage("popping");
    onBurst();

    window.setTimeout(() => {
      onComplete();
    }, 850);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04, transition: { duration: 0.35 } }}
      className="fixed inset-0 z-30 flex flex-col items-center justify-center overflow-y-auto px-5 pt-20 pb-10 text-center"
      aria-live="polite"
    >
      <div className="relative z-10 flex w-full max-w-[380px] flex-col items-center">
        {/* Badge destinataire */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-extrabold text-santa shadow-sm ring-1 ring-santa/15"
        >
          <span>🎁</span>
          <span>
            {recipientName
              ? `Surprise pour ${recipientName} !`
              : "Tu as reçu un cadeau de Noël !"}
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06 }}
          className="font-display mb-8 text-3xl font-bold text-cocoa sm:text-4xl"
        >
          De la part de{" "}
          <span style={{ color: theme.titleColor }}>{senderName}</span> 🥰
        </motion.h1>

        {/* Boîte cadeau 3D rebondissante */}
        <motion.button
          type="button"
          onClick={handleOpenGift}
          aria-label={`Ouvrir le cadeau de Noël de ${senderName}`}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.94 }}
          className="group relative mb-9 flex h-52 w-52 cursor-pointer flex-col items-center justify-end focus:outline-none focus-visible:ring-4 focus-visible:ring-gold/60 sm:h-56 sm:w-56"
        >
          {/* Ombre douce au sol */}
          <div
            aria-hidden="true"
            className="absolute -bottom-3 h-7 w-44 rounded-full bg-cocoa/15 blur-md"
          />

          <div
            className={`relative flex flex-col items-center ${
              stage === "closed" ? "gift-wiggle" : ""
            }`}
          >
            {/* Couvercle + nœud qui saute à l'ouverture */}
            <motion.div
              animate={
                stage === "popping"
                  ? { y: -90, rotate: -18, opacity: 0, scale: 1.15 }
                  : { y: 0, rotate: 0, opacity: 1, scale: 1 }
              }
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-20 flex flex-col items-center"
            >
              {/* Nœud papillon du cadeau */}
              <div className="relative -mb-2 flex items-end justify-center gap-1">
                <span
                  style={{ borderColor: theme.giftRibbon }}
                  className="h-9 w-11 -rotate-20 rounded-full border-[6px] bg-white/25"
                />
                <span
                  style={{ borderColor: theme.giftRibbon }}
                  className="h-9 w-11 rotate-20 rounded-full border-[6px] bg-white/25"
                />
                <span
                  style={{ backgroundColor: theme.giftRibbon }}
                  className="absolute bottom-0 h-5 w-5 rounded-full shadow-sm"
                />
              </div>

              {/* Couvercle */}
              <div
                style={{ background: theme.giftBoxBg }}
                className="relative h-11 w-48 overflow-hidden rounded-xl shadow-[0_6px_14px_rgba(0,0,0,0.2)] sm:w-52"
              >
                <div
                  style={{ backgroundColor: theme.giftRibbon }}
                  className="absolute inset-y-0 left-1/2 w-8 -translate-x-1/2"
                />
              </div>
            </motion.div>

            {/* Corps de la boîte */}
            <motion.div
              animate={
                stage === "popping"
                  ? { scale: 1.08, opacity: 0, y: 18 }
                  : { scale: 1, opacity: 1, y: 0 }
              }
              transition={{ duration: 0.5, delay: 0.1 }}
              style={{ background: theme.giftBoxBg }}
              className="relative -mt-1 flex h-32 w-44 items-center justify-center overflow-hidden rounded-b-2xl shadow-[0_18px_32px_-8px_rgba(0,0,0,0.25)] sm:h-36 sm:w-48"
            >
              {/* Rubans croisés */}
              <div
                style={{ backgroundColor: theme.giftRibbon }}
                className="absolute inset-y-0 left-1/2 w-8 -translate-x-1/2"
              />
              <div
                style={{ backgroundColor: theme.giftRibbon }}
                className="absolute inset-x-0 top-1/2 h-7 -translate-y-1/2"
              />
              {/* Étiquette centrale */}
              <span className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full bg-white text-2xl shadow-md">
                {theme.emoji}
              </span>
            </motion.div>
          </div>
        </motion.button>

        {/* Bouton tactile 3D mobile-first */}
        <button
          type="button"
          onClick={handleOpenGift}
          className="btn-fun-primary inline-flex min-h-[54px] w-full max-w-[300px] cursor-pointer items-center justify-center gap-2 rounded-2xl px-7 py-3.5 font-display text-lg font-bold tracking-wide focus:outline-none focus-visible:ring-4 focus-visible:ring-santa/35"
        >
          <span>Ouvrir mon cadeau !</span>
          <span aria-hidden="true">🎉</span>
        </button>

        <p className="mt-3 text-xs font-bold text-cocoa-soft/80">
          Touche le cadeau pour déclencher la musique &amp; les confettis 🎶
        </p>
      </div>
    </motion.div>
  );
}

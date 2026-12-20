import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Star } from "lucide-react";

interface OpeningSequenceProps {
  senderName: string;
  onComplete: () => void;
  onBurst: () => void;
}

type Stage = "sealed" | "opening" | "emerging";

export function OpeningSequence({
  senderName,
  onComplete,
  onBurst,
}: OpeningSequenceProps) {
  const [stage, setStage] = useState<Stage>("sealed");

  useEffect(() => {
    const t1 = window.setTimeout(() => {
      setStage("opening");
      onBurst();
    }, 950);

    const t2 = window.setTimeout(() => {
      setStage("emerging");
    }, 1600);

    const t3 = window.setTimeout(() => {
      onComplete();
    }, 2350);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [onComplete, onBurst]);

  const handleSkipNow = () => {
    onBurst();
    onComplete();
  };

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.45, ease: "easeOut" } }}
      className="fixed inset-0 z-30 flex flex-col items-center justify-center px-5 py-10"
      aria-live="polite"
    >
      {/* Voile nocturne chaleureux pour mettre l'enveloppe en valeur */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(230,195,115,0.14)_0%,rgba(6,14,31,0.72)_55%,rgba(4,9,20,0.88)_100%)]"
      />

      <div className="relative z-10 flex w-full max-w-md flex-col items-center text-center">
        {/* Mention douce */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: stage === "sealed" ? 1 : 0, y: stage === "sealed" ? 0 : -10 }}
          transition={{ duration: 0.4 }}
          className="mb-14 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-midnight/60 px-4 py-1.5 text-xs font-medium tracking-[0.18em] text-gold-bright uppercase backdrop-blur-md sm:mb-16"
        >
          <Sparkles className="h-3.5 w-3.5 text-gold" />
          Un vœu vous est adressé
        </motion.p>

        {/* Enveloppe de Noël de luxe */}
        <div className="envelope-perspective relative w-full max-w-[360px]">
          <motion.button
            type="button"
            onClick={handleSkipNow}
            aria-label={`Ouvrir la carte de Noël de la part de ${senderName}`}
            initial={{ scale: 0.88, opacity: 0, y: 22 }}
            animate={{
              scale: stage === "emerging" ? 1.06 : 1,
              opacity: stage === "emerging" ? 0 : 1,
              y: stage === "emerging" ? -28 : 0,
            }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="group relative block aspect-[16/11] w-full cursor-pointer rounded-2xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            {/* Halo lumineux doré sous l'enveloppe */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 rounded-[28px] bg-[radial-gradient(circle,rgba(230,195,115,0.28)_0%,rgba(158,27,44,0.12)_45%,transparent_75%)] blur-xl"
            />

            {/* Corps arrière de l'enveloppe */}
            <div className="absolute inset-0 overflow-hidden rounded-2xl border border-gold/45 bg-gradient-to-br from-[#0e203f] via-[#09152b] to-[#0a2921] shadow-[0_28px_70px_rgba(0,0,0,0.75)]">
              {/* Motif subtil doré intérieur */}
              <div
                aria-hidden="true"
                className="absolute inset-2 rounded-xl border border-gold/15"
              />
            </div>

            {/* Carte dorée qui s'élève à l'ouverture */}
            <motion.div
              initial={{ y: 18, opacity: 1 }}
              animate={{
                y: stage === "opening" || stage === "emerging" ? -72 : 18,
                opacity: 1,
              }}
              transition={{ duration: 0.65, delay: stage === "opening" ? 0.14 : 0, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-4 top-3 bottom-4 z-10 flex flex-col items-center justify-start rounded-xl border border-gold/65 bg-gradient-to-b from-[#fffaf0] to-[#f4ead4] px-4 pt-5 pb-12 text-center shadow-[0_14px_40px_rgba(0,0,0,0.42)]"
            >
              <Star className="mb-1 h-4 w-4 shrink-0 fill-[#d4a23c] text-[#d4a23c]" />
              <span
                className="font-script block px-3 text-[28px] text-[#8f1827] sm:text-[34px]"
                style={{ lineHeight: 1.15 }}
              >
                Joyeux Noël !
              </span>
              <span className="mt-0.5 line-clamp-1 max-w-full px-2 text-[10px] font-semibold tracking-[0.14em] text-[#5c4824] uppercase sm:text-[11px]">
                De {senderName}
              </span>
            </motion.div>

            {/* Plis inférieurs gauche / droit / bas */}
            <svg
              aria-hidden="true"
              viewBox="0 0 360 248"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 z-20 h-full w-full rounded-2xl"
            >
              <defs>
                <linearGradient id="envLeft" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#102549" />
                  <stop offset="100%" stopColor="#081429" />
                </linearGradient>
                <linearGradient id="envRight" x1="1" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0d2040" />
                  <stop offset="100%" stopColor="#0a231e" />
                </linearGradient>
                <linearGradient id="envBottom" x1="0" y1="1" x2="0" y2="0">
                  <stop offset="0%" stopColor="#071224" />
                  <stop offset="100%" stopColor="#11274c" />
                </linearGradient>
              </defs>
              <polygon points="0,0 180,136 0,248" fill="url(#envLeft)" stroke="rgba(230,195,115,0.22)" strokeWidth="1" />
              <polygon points="360,0 180,136 360,248" fill="url(#envRight)" stroke="rgba(230,195,115,0.22)" strokeWidth="1" />
              <polygon points="0,248 180,116 360,248" fill="url(#envBottom)" stroke="rgba(230,195,115,0.34)" strokeWidth="1" />
            </svg>

            {/* Rabat supérieur articulé en 3D */}
            <motion.div
              animate={{
                rotateX: stage === "opening" || stage === "emerging" ? 180 : 0,
              }}
              transition={{ duration: 0.72, ease: [0.32, 0.72, 0, 1] }}
              className="envelope-flap pointer-events-none absolute inset-x-0 top-0 h-[58%]"
              style={{ zIndex: stage === "sealed" ? 30 : 2 }}
            >
              <svg
                viewBox="0 0 360 144"
                preserveAspectRatio="none"
                className="h-full w-full drop-shadow-[0_12px_20px_rgba(0,0,0,0.45)]"
              >
                <defs>
                  <linearGradient id="envFlap" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#142d57" />
                    <stop offset="100%" stopColor="#0a1933" />
                  </linearGradient>
                </defs>
                <polygon
                  points="0,0 360,0 180,140"
                  fill="url(#envFlap)"
                  stroke="rgba(230,195,115,0.52)"
                  strokeWidth="1.4"
                />
              </svg>
            </motion.div>

            {/* Sceau de cire rouge & or */}
            <AnimatePresence>
              {stage === "sealed" && (
                <motion.div
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{
                    scale: 1.35,
                    opacity: 0,
                    transition: { duration: 0.25 },
                  }}
                  transition={{ duration: 0.45, delay: 0.15 }}
                  className="wax-seal-pulse absolute top-[54%] left-1/2 z-40 flex h-[68px] w-[68px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-gold/80 bg-[radial-gradient(circle_at_32%_30%,#d43548_0%,#9e1b2c_52%,#690d1a_100%)] transition-transform duration-300 group-hover:scale-105"
                >
                  <div className="flex h-[52px] w-[52px] items-center justify-center rounded-full border border-gold/45">
                    <Star className="h-6 w-6 fill-gold-bright text-gold-bright drop-shadow-[0_0_8px_rgba(245,223,158,0.85)]" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </div>

        {/* Nom de l'expéditeur + action rapide */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: stage === "emerging" ? 0 : 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.15 }}
          className="mt-7 flex flex-col items-center gap-3"
        >
          <p className="font-display text-lg text-ivory/95 sm:text-xl">
            De la part de{" "}
            <span className="font-semibold text-gold-bright">{senderName}</span>{" "}
            <span aria-hidden="true">❤️</span>
          </p>
          <button
            type="button"
            onClick={handleSkipNow}
            className="rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide text-ivory/70 underline decoration-gold/40 underline-offset-4 transition hover:text-gold-bright hover:decoration-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            Ouvrir immédiatement
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}

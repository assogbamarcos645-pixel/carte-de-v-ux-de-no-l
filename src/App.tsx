import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, MotionConfig } from "framer-motion";
import {
  buildPersonalizedUrl,
  getCardParamsFromUrl,
} from "./lib/shareUtils";
import { type CardThemeId, type MessageVibeId } from "./lib/cardThemes";
import { chimePlayer, type MelodyId } from "./lib/chimeAudio";
import { WinterAtmosphere } from "./components/WinterAtmosphere";
import { OpeningSequence } from "./components/OpeningSequence";
import { GreetingCard } from "./components/GreetingCard";
import { CreatorCard } from "./components/CreatorCard";
import { ChristmasCountdown } from "./components/ChristmasCountdown";

type ViewMode = "opening" | "greeting" | "creator";

function getPrefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const WATERMARK_ROWS = Array.from({ length: 7 });
const WATERMARK_COLS = Array.from({ length: 4 });

export function App() {
  const initialParams = getCardParamsFromUrl();
  const [senderName, setSenderName] = useState<string | null>(initialParams.from);
  const [recipientName, setRecipientName] = useState<string | null>(
    initialParams.to
  );
  const [themeId, setThemeId] = useState<CardThemeId>(initialParams.theme);
  const [vibeId, setVibeId] = useState<MessageVibeId>(initialParams.vibe);
  const [songId, setSongId] = useState<MelodyId>(initialParams.song);
  const [customMessage, setCustomMessage] = useState<string>(
    initialParams.customMessage
  );
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    if (!initialParams.from) return "creator";
    return getPrefersReducedMotion() ? "greeting" : "opening";
  });
  const [burstKey, setBurstKey] = useState(0);

  const triggerBurst = useCallback(() => {
    setBurstKey((prev) => prev + 1);
  }, []);

  // Synchronise la mélodie sélectionnée avec le synthétiseur Web Audio
  useEffect(() => {
    chimePlayer.setMelody(songId);
  }, [songId]);

  const ensureAutoAudio = useCallback(async () => {
    await chimePlayer.start();
  }, []);

  // Démarrage automatique à l'ouverture du lien + déverrouillage instantané au tout premier geste
  useEffect(() => {
    let cancelled = false;

    const removeUnlockListeners = () => {
      window.removeEventListener("pointerdown", handleFirstGesture);
      window.removeEventListener("touchstart", handleFirstGesture);
      window.removeEventListener("click", handleFirstGesture);
      window.removeEventListener("keydown", handleFirstGesture);
    };

    const attemptStart = async () => {
      if (cancelled) return;
      const ok = await chimePlayer.start();
      if (!cancelled && ok) {
        removeUnlockListeners();
      }
    };

    const handleFirstGesture = () => {
      void attemptStart();
    };

    void attemptStart();

    window.addEventListener("pointerdown", handleFirstGesture, { passive: true });
    window.addEventListener("touchstart", handleFirstGesture, { passive: true });
    window.addEventListener("click", handleFirstGesture, { passive: true });
    window.addEventListener("keydown", handleFirstGesture, { passive: true });

    return () => {
      cancelled = true;
      removeUnlockListeners();
      chimePlayer.stop();
    };
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const next = getCardParamsFromUrl();
      setSenderName(next.from);
      setRecipientName(next.to);
      setThemeId(next.theme);
      setVibeId(next.vibe);
      setSongId(next.song);
      setCustomMessage(next.customMessage);
      if (next.from) {
        setViewMode(getPrefersReducedMotion() ? "greeting" : "opening");
      } else {
        setViewMode("creator");
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    if (senderName && viewMode !== "creator") {
      document.title = `🎁 Joyeux Noël de ${senderName} !`;
    } else {
      document.title = "Noël Magique — Carte de vœux fun";
    }
  }, [senderName, viewMode]);

  const handleOpeningComplete = useCallback(() => {
    chimePlayer.playSparkleChime();
    triggerBurst();
    setViewMode("greeting");
  }, [triggerBurst]);

  const handleReplayOpening = useCallback(() => {
    if (getPrefersReducedMotion()) {
      triggerBurst();
      return;
    }
    setViewMode("opening");
  }, [triggerBurst]);

  const handleLinkCreated = useCallback(
    (_createdName: string) => {
      void ensureAutoAudio();
      triggerBurst();
      chimePlayer.playSparkleChime();
    },
    [ensureAutoAudio, triggerBurst]
  );

  const handlePreviewCard = useCallback(
    ({
      from,
      to,
      theme,
      vibe,
      song,
      customMessage: msg,
    }: {
      from: string;
      to: string;
      theme: CardThemeId;
      vibe: MessageVibeId;
      song: MelodyId;
      customMessage: string;
    }) => {
      const nextUrl = buildPersonalizedUrl(from, {
        to,
        theme,
        vibe,
        song,
        customMessage: msg,
      });
      if (window.location.href !== nextUrl) {
        window.history.pushState({}, "", nextUrl);
      }
      setSenderName(from);
      setRecipientName(to || null);
      setThemeId(theme);
      setVibeId(vibe);
      setSongId(song);
      setCustomMessage(msg);
      setViewMode(getPrefersReducedMotion() ? "greeting" : "opening");
      triggerBurst();
    },
    [triggerBurst]
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-[100svh] w-full flex-col overflow-x-hidden pb-[env(safe-area-inset-bottom)] text-cocoa">
        {/* Filigrane diagonal "Joyeux Noël" subtil en arrière-plan */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 flex flex-col justify-around overflow-hidden select-none"
        >
          <div className="-rotate-18 flex flex-col gap-14 scale-125 sm:gap-20">
            {WATERMARK_ROWS.map((_, rIdx) => (
              <div
                key={rIdx}
                className={`flex justify-around gap-12 whitespace-nowrap ${
                  rIdx % 2 === 1 ? "translate-x-16" : ""
                }`}
              >
                {WATERMARK_COLS.map((__, cIdx) => (
                  <span
                    key={cIdx}
                    className="font-display text-2xl font-bold tracking-[0.18em] text-santa/[0.045] uppercase sm:text-4xl"
                  >
                    Joyeux Noël ✦
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Neige douce & confettis colorés automatiques */}
        <WinterAtmosphere burstKey={burstKey} />

        {/* Barre supérieure mobile-first avec marque + compte à rebours dynamique */}
        <header className="relative z-40 mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-2 px-4 pt-3.5 pb-1 sm:px-6 sm:pt-5">
          <a
            href={window.location.pathname}
            onClick={(e) => {
              e.preventDefault();
              setViewMode("creator");
            }}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-white/90 px-3.5 py-1.5 shadow-xs ring-1 ring-cocoa/10 transition hover:ring-santa/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-santa"
          >
            <span className="text-lg leading-none" aria-hidden="true">
              🎄
            </span>
            <span className="font-display text-base font-bold text-cocoa sm:text-lg">
              Noël Magique
            </span>
          </a>

          <ChristmasCountdown />
        </header>

        {/* Séquence cadeau surprise rebondissant */}
        <AnimatePresence>
          {viewMode === "opening" && senderName && (
            <OpeningSequence
              senderName={senderName}
              recipientName={recipientName}
              themeId={themeId}
              onComplete={handleOpeningComplete}
              onBurst={triggerBurst}
              onEnsureAudio={() => {
                void ensureAutoAudio();
              }}
            />
          )}
        </AnimatePresence>

        {/* Contenu principal mobile-first */}
        {viewMode !== "opening" && (
          <>
            <main className="relative z-20 mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 py-4 sm:px-6 sm:py-8">
              <AnimatePresence mode="wait">
                {viewMode === "greeting" && senderName ? (
                  <GreetingCard
                    key="view-greeting"
                    senderName={senderName}
                    recipientName={recipientName}
                    themeId={themeId}
                    vibeId={vibeId}
                    songId={songId}
                    customMessage={customMessage}
                    onCreateOwn={() => {
                      setViewMode("creator");
                      triggerBurst();
                    }}
                    onReplayOpening={handleReplayOpening}
                  />
                ) : (
                  <CreatorCard
                    key="view-creator"
                    themeId={themeId}
                    vibeId={vibeId}
                    songId={songId}
                    onThemeChange={setThemeId}
                    onVibeChange={setVibeId}
                    onSongChange={setSongId}
                    receivedFrom={senderName}
                    onBackToReceived={
                      senderName ? () => setViewMode("greeting") : undefined
                    }
                    onLinkCreated={handleLinkCreated}
                    onPreviewCard={handlePreviewCard}
                  />
                )}
              </AnimatePresence>
            </main>

            <footer className="relative z-20 px-4 pt-2 pb-5 text-center text-xs font-bold text-cocoa-soft/75">
              Joyeuses fêtes ! Partage la magie de Noël sans limite 🎅✨
            </footer>
          </>
        )}
      </div>
    </MotionConfig>
  );
}

export default App;

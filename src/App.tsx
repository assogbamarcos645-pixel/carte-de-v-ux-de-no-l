import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig } from "framer-motion";
import {
  buildPersonalizedUrl,
  getCardParamsFromUrl,
} from "./lib/shareUtils";
import { type CardThemeId, type MessageVibeId } from "./lib/cardThemes";
import { chimePlayer } from "./lib/chimeAudio";
import { WinterAtmosphere } from "./components/WinterAtmosphere";
import { OpeningSequence } from "./components/OpeningSequence";
import { GreetingCard } from "./components/GreetingCard";
import { CreatorCard } from "./components/CreatorCard";
import { SoundToggle } from "./components/SoundToggle";

type ViewMode = "opening" | "greeting" | "creator";

function getPrefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function App() {
  const initialParams = getCardParamsFromUrl();
  const [senderName, setSenderName] = useState<string | null>(initialParams.from);
  const [recipientName, setRecipientName] = useState<string | null>(
    initialParams.to
  );
  const [themeId, setThemeId] = useState<CardThemeId>(initialParams.theme);
  const [vibeId, setVibeId] = useState<MessageVibeId>(initialParams.vibe);
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    if (!initialParams.from) return "creator";
    return getPrefersReducedMotion() ? "greeting" : "opening";
  });
  const [burstKey, setBurstKey] = useState(0);
  const [isSoundOn, setIsSoundOn] = useState(false);
  const [needsTapToUnlock, setNeedsTapToUnlock] = useState(false);
  const userMutedRef = useRef(false);

  const triggerBurst = useCallback(() => {
    setBurstKey((prev) => prev + 1);
  }, []);

  /**
   * Démarre automatiquement la musique de Noël si l'utilisateur ne l'a pas coupée.
   */
  const ensureAutoAudio = useCallback(async () => {
    if (userMutedRef.current) return;
    const started = await chimePlayer.start();
    if (started) {
      setIsSoundOn(true);
      setNeedsTapToUnlock(false);
    } else {
      setNeedsTapToUnlock(true);
    }
  }, []);

  // Démarrage automatique au chargement + déverrouillage instantané au tout premier toucher/clic (mobile & desktop)
  useEffect(() => {
    let cancelled = false;

    const attemptStart = async () => {
      if (cancelled || userMutedRef.current) return;
      const ok = await chimePlayer.start();
      if (cancelled) return;
      if (ok) {
        setIsSoundOn(true);
        setNeedsTapToUnlock(false);
        removeUnlockListeners();
      } else {
        setNeedsTapToUnlock(true);
      }
    };

    const handleFirstGesture = () => {
      void attemptStart();
    };

    const removeUnlockListeners = () => {
      window.removeEventListener("pointerdown", handleFirstGesture);
      window.removeEventListener("touchstart", handleFirstGesture);
      window.removeEventListener("keydown", handleFirstGesture);
    };

    // 1. Tentative immédiate dès le montage
    void attemptStart();

    // 2. Déverrouillage automatique au premier geste (obligatoire sur Safari iOS / Chrome Android)
    window.addEventListener("pointerdown", handleFirstGesture, { passive: true });
    window.addEventListener("touchstart", handleFirstGesture, { passive: true });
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

  const handleToggleSound = async () => {
    if (isSoundOn) {
      userMutedRef.current = true;
      chimePlayer.stop();
      setIsSoundOn(false);
      setNeedsTapToUnlock(false);
    } else {
      userMutedRef.current = false;
      const ok = await chimePlayer.start();
      setIsSoundOn(ok);
      setNeedsTapToUnlock(!ok);
    }
  };

  const handleOpeningComplete = useCallback(() => {
    chimePlayer.playSparkleChime();
    setViewMode("greeting");
  }, []);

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
    }: {
      from: string;
      to: string;
      theme: CardThemeId;
      vibe: MessageVibeId;
    }) => {
      const nextUrl = buildPersonalizedUrl(from, { to, theme, vibe });
      if (window.location.href !== nextUrl) {
        window.history.pushState({}, "", nextUrl);
      }
      setSenderName(from);
      setRecipientName(to || null);
      setThemeId(theme);
      setVibeId(vibe);
      setViewMode(getPrefersReducedMotion() ? "greeting" : "opening");
      triggerBurst();
    },
    [triggerBurst]
  );

  const handleCelebrate = useCallback(() => {
    void ensureAutoAudio();
    triggerBurst();
    chimePlayer.playSparkleChime();
  }, [ensureAutoAudio, triggerBurst]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-[100svh] w-full flex-col overflow-x-hidden pb-[env(safe-area-inset-bottom)] text-cocoa">
        {/* Neige douce & explosions de confettis colorés */}
        <WinterAtmosphere burstKey={burstKey} />

        {/* Barre supérieure compacte mobile-first */}
        <header className="relative z-40 mx-auto flex w-full max-w-5xl items-center justify-between px-4 pt-3.5 pb-1 sm:px-6 sm:pt-5">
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

          <SoundToggle
            isPlaying={isSoundOn}
            needsTapToUnlock={needsTapToUnlock}
            onToggle={handleToggleSound}
          />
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
                    onCreateOwn={() => {
                      setViewMode("creator");
                      triggerBurst();
                    }}
                    onReplayOpening={handleReplayOpening}
                    onCelebrate={handleCelebrate}
                  />
                ) : (
                  <CreatorCard
                    key="view-creator"
                    themeId={themeId}
                    vibeId={vibeId}
                    onThemeChange={setThemeId}
                    onVibeChange={setVibeId}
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

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { Sparkles } from "lucide-react";
import {
  buildPersonalizedUrl,
  getSenderFromUrl,
} from "./lib/shareUtils";
import { chimePlayer } from "./lib/chimeAudio";
import { WinterAtmosphere } from "./components/WinterAtmosphere";
import { FairyLights } from "./components/FairyLights";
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
  const initialSender = getSenderFromUrl();
  const [senderName, setSenderName] = useState<string | null>(initialSender);
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    if (!initialSender) return "creator";
    return getPrefersReducedMotion() ? "greeting" : "opening";
  });
  const [burstKey, setBurstKey] = useState(0);
  const [isSoundOn, setIsSoundOn] = useState(false);

  const triggerBurst = useCallback(() => {
    setBurstKey((prev) => prev + 1);
  }, []);

  // Synchronisation avec le bouton Précédent/Suivant du navigateur
  useEffect(() => {
    const handlePopState = () => {
      const fromUrl = getSenderFromUrl();
      setSenderName(fromUrl);
      if (fromUrl) {
        setViewMode(getPrefersReducedMotion() ? "greeting" : "opening");
      } else {
        setViewMode("creator");
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Met à jour dynamiquement le titre de l'onglet
  useEffect(() => {
    if (senderName && viewMode !== "creator") {
      document.title = `Joyeux Noël de la part de ${senderName} ✨`;
    } else {
      document.title = "Joyeux Noël — Carte de vœux magique";
    }
  }, [senderName, viewMode]);

  // Arrêt propre de l'audio au démontage
  useEffect(() => {
    return () => {
      chimePlayer.stop();
    };
  }, []);

  const handleToggleSound = async () => {
    if (isSoundOn) {
      chimePlayer.stop();
      setIsSoundOn(false);
    } else {
      const ok = await chimePlayer.start();
      setIsSoundOn(ok);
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
      triggerBurst();
      chimePlayer.playSparkleChime();
    },
    [triggerBurst]
  );

  const handlePreviewCard = useCallback(
    (name: string) => {
      const nextUrl = buildPersonalizedUrl(name);
      if (window.location.href !== nextUrl) {
        window.history.pushState({}, "", nextUrl);
      }
      setSenderName(name);
      setViewMode(getPrefersReducedMotion() ? "greeting" : "opening");
      triggerBurst();
    },
    [triggerBurst]
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-[100svh] w-full overflow-x-hidden bg-midnight text-ivory">
        {/* Arrière-plan féérique haute définition responsive */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        >
          {/* Desktop / paysage */}
          <img
            src="/images/christmas-scene.png"
            alt=""
            className="bg-ken-burns hidden h-full w-full object-cover object-right lg:block"
          />
          {/* Mobile & tablette portrait */}
          <img
            src="/images/christmas-scene-mobile.png"
            alt=""
            className="bg-ken-burns block h-full w-full object-cover object-bottom lg:hidden"
          />

          {/* Voile dégradé cinématographique pour contraste optimal sans masquer le sapin */}
          <div className="absolute inset-0 hidden bg-[linear-gradient(100deg,rgba(4,10,24,0.82)_0%,rgba(6,14,31,0.58)_42%,rgba(6,14,31,0.16)_72%,rgba(4,10,22,0.22)_100%)] lg:block" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(4,10,24,0.72)_0%,rgba(6,14,31,0.42)_45%,rgba(6,14,31,0.68)_100%)] lg:hidden" />

          {/* Dégradé inférieur discret pour lisibilité du pied de page */}
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#040914]/78 via-[#040914]/25 to-transparent" />

          {/* Halo subtil chaud */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_75%,rgba(230,180,82,0.16)_0%,transparent_55%)]" />
        </div>

        {/* Neige, étoiles scintillantes & particules dorées */}
        <WinterAtmosphere burstKey={burstKey} />

        {/* Guirlande lumineuse dorée */}
        <FairyLights />

        {/* Contrôle d'ambiance sonore (Web Audio API) */}
        <SoundToggle isPlaying={isSoundOn} onToggle={handleToggleSound} />

        {/* Sequence d'ouverture animée (lien personnalisé ?from=) */}
        <AnimatePresence>
          {viewMode === "opening" && senderName && (
            <OpeningSequence
              senderName={senderName}
              onComplete={handleOpeningComplete}
              onBurst={triggerBurst}
            />
          )}
        </AnimatePresence>

        {/* Contenu principal — aligné à gauche sur ordinateur pour laisser rayonner le sapin */}
        {viewMode !== "opening" && (
          <div className="relative z-20 flex min-h-[100svh] flex-col">
            <main className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center px-4 pt-16 pb-10 sm:px-8 lg:justify-start lg:pl-12">
              <AnimatePresence mode="wait">
                {viewMode === "greeting" && senderName ? (
                  <GreetingCard
                    key="view-greeting"
                    senderName={senderName}
                    onCreateOwn={() => {
                      setViewMode("creator");
                      triggerBurst();
                    }}
                    onReplayOpening={handleReplayOpening}
                  />
                ) : (
                  <CreatorCard
                    key="view-creator"
                    receivedFrom={senderName}
                    onBackToReceived={
                      senderName
                        ? () => setViewMode("greeting")
                        : undefined
                    }
                    onLinkCreated={handleLinkCreated}
                    onPreviewCard={handlePreviewCard}
                  />
                )}
              </AnimatePresence>
            </main>

            {/* Pied de page discret */}
            <footer className="relative z-20 px-4 pb-5 text-center lg:text-left">
              <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 text-[11px] tracking-wide text-ivory/80 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] sm:flex-row lg:pl-12">
                <p className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-3 w-3 text-gold" />
                  <span>Un seul vœu de Noël, à partager sans limite</span>
                </p>
                <p className="text-ivory/72">
                  Joyeuses fêtes de fin d'année ✨
                </p>
              </div>
            </footer>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}

export default App;

import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Gift,
  Heart,
  Pencil,
  Sparkles,
  Wand2,
} from "lucide-react";
import {
  buildPersonalizedUrl,
  CHRISTMAS_MESSAGE,
  MAX_NAME_LENGTH,
  normalizeName,
} from "../lib/shareUtils";
import { SharePanel } from "./SharePanel";

interface CreatorCardProps {
  initialName?: string;
  receivedFrom?: string | null;
  onBackToReceived?: () => void;
  onLinkCreated: (name: string) => void;
  onPreviewCard: (name: string) => void;
}

export function CreatorCard({
  initialName = "",
  receivedFrom = null,
  onBackToReceived,
  onLinkCreated,
  onPreviewCard,
}: CreatorCardProps) {
  const [nameInput, setNameInput] = useState(initialName);
  const [generatedName, setGeneratedName] = useState<string | null>(
    initialName ? normalizeName(initialName) : null
  );
  const [error, setError] = useState<string | null>(null);

  const shareUrl = generatedName ? buildPersonalizedUrl(generatedName) : "";

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = normalizeName(nameInput);
    if (cleaned.length < 2) {
      setError("Veuillez saisir votre prénom et nom (au moins 2 caractères).");
      return;
    }
    setError(null);
    setGeneratedName(cleaned);
    onLinkCreated(cleaned);
  };

  const handleEdit = () => {
    setGeneratedName(null);
    setError(null);
  };

  return (
    <motion.section
      key="creator-card"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -18 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="glass-luxury relative w-full max-w-[540px] overflow-hidden rounded-[28px] p-6 sm:p-9"
    >
      {/* Coins décoratifs dorés subtils */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-4 left-4 h-5 w-5 border-t border-l border-gold/45 rounded-tl-md"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-4 right-4 h-5 w-5 border-t border-r border-gold/45 rounded-tr-md"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 left-4 h-5 w-5 border-b border-l border-gold/45 rounded-bl-md"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 right-4 h-5 w-5 border-b border-r border-gold/45 rounded-br-md"
      />

      {/* Lueur de fond chaleureuse */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-56 w-56 rounded-full bg-gold/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -bottom-24 h-56 w-56 rounded-full bg-crimson/18 blur-3xl"
      />

      <div className="relative z-10">
        {/* Retour vers la carte reçue */}
        {receivedFrom && onBackToReceived && (
          <button
            type="button"
            onClick={onBackToReceived}
            className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-gold-bright/90 transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Revoir le vœu de {receivedFrom}</span>
          </button>
        )}

        {/* En-tête */}
        <div className="mb-6 text-center sm:text-left">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-white/[0.05] px-3.5 py-1 text-[11px] font-semibold tracking-[0.18em] text-gold-bright uppercase">
            <Gift className="h-3.5 w-3.5 text-gold" />
            {receivedFrom ? "Prolongez la magie" : "Carte de vœux magique"}
          </div>

          <h1 className="font-display text-gold-gradient text-4xl font-semibold tracking-tight sm:text-[46px] sm:leading-[1.1]">
            Joyeux Noël
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-ivory/82 sm:text-[15px]">
            {receivedFrom
              ? "À votre tour d'illuminer le cœur de vos proches ! Entrez votre nom pour obtenir votre propre lien personnalisé."
              : "Un seul vœu, rempli de chaleur et d'étoiles, à partager sans limite avec ceux que vous aimez."}
          </p>
        </div>

        <div className="gold-hairline mb-6" />

        {!generatedName ? (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="sender-name"
                className="mb-2 block text-xs font-semibold tracking-[0.14em] text-gold uppercase"
              >
                Votre prénom et nom
              </label>
              <input
                id="sender-name"
                name="senderName"
                type="text"
                autoComplete="name"
                maxLength={MAX_NAME_LENGTH}
                placeholder="Ex. Eudes AGBADJA"
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value);
                  if (error) setError(null);
                }}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "name-error" : "name-help"}
                className="w-full rounded-xl border border-gold/35 bg-[#040a16]/75 px-4 py-3.5 text-base text-ivory placeholder:text-ivory/38 shadow-inner transition focus:border-gold focus:bg-[#050d1c]/90 focus:ring-2 focus:ring-gold/25 focus:outline-none"
              />
              {error ? (
                <p
                  id="name-error"
                  role="alert"
                  className="mt-2 text-xs font-medium text-rose-300"
                >
                  {error}
                </p>
              ) : (
                <p id="name-help" className="mt-2 text-xs text-ivory/58">
                  Ce nom s'affichera joliment sur la carte reçue par vos proches.
                </p>
              )}
            </div>

            <button
              type="submit"
              className="btn-gold inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl px-6 py-3.5 text-[15px] font-bold tracking-wide focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-bright focus-visible:ring-offset-2 focus-visible:ring-offset-midnight"
            >
              <Wand2 className="h-4 w-4" />
              <span>Créer mon lien</span>
            </button>

            {/* Aperçu poétique du message unique */}
            <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] text-gold/85 uppercase">
                <Sparkles className="h-3 w-3" />
                Le message envoyé à vos proches
              </p>
              <p className="font-display text-[13.5px] leading-relaxed text-ivory/78 italic sm:text-sm">
                « {CHRISTMAS_MESSAGE} »
              </p>
            </div>
          </form>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-400/25 bg-emerald-950/35 px-4 py-3">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-[0.14em] text-emerald-300 uppercase">
                  Carte prête à partager !
                </p>
                <p className="truncate font-display text-base text-ivory sm:text-lg">
                  De la part de{" "}
                  <span className="font-semibold text-gold-bright">
                    {generatedName}
                  </span>{" "}
                  <Heart className="mb-0.5 inline h-3.5 w-3.5 fill-crimson-bright text-crimson-bright" />
                </p>
              </div>
              <button
                type="button"
                onClick={handleEdit}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] px-2.5 py-1.5 text-xs font-medium text-ivory/85 transition hover:border-gold/45 hover:text-gold-bright focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <Pencil className="h-3 w-3" />
                <span>Modifier</span>
              </button>
            </div>

            <SharePanel
              senderName={generatedName}
              shareUrl={shareUrl}
              onPreviewCard={() => onPreviewCard(generatedName)}
            />
          </div>
        )}
      </div>
    </motion.section>
  );
}

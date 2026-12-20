import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Pencil, PenLine, Sparkles } from "lucide-react";
import {
  buildPersonalizedUrl,
  MAX_CUSTOM_MESSAGE_LENGTH,
  MAX_NAME_LENGTH,
  normalizeCustomMessage,
  normalizeName,
} from "../lib/shareUtils";
import {
  CARD_THEMES,
  MELODY_LIST,
  THEME_LIST,
  VIBE_LIST,
  type CardThemeId,
  type MessageVibeId,
} from "../lib/cardThemes";
import type { MelodyId } from "../lib/chimeAudio";
import { LuxuryCardVisual } from "./LuxuryCardVisual";
import { SharePanel } from "./SharePanel";

interface CreatorCardProps {
  initialName?: string;
  initialRecipient?: string;
  initialCustomMessage?: string;
  themeId: CardThemeId;
  vibeId: MessageVibeId;
  songId: MelodyId;
  onThemeChange: (theme: CardThemeId) => void;
  onVibeChange: (vibe: MessageVibeId) => void;
  onSongChange: (song: MelodyId) => void;
  receivedFrom?: string | null;
  onBackToReceived?: () => void;
  onLinkCreated: (name: string) => void;
  onPreviewCard: (payload: {
    from: string;
    to: string;
    theme: CardThemeId;
    vibe: MessageVibeId;
    song: MelodyId;
    customMessage: string;
  }) => void;
}

export function CreatorCard({
  initialName = "",
  initialRecipient = "",
  initialCustomMessage = "",
  themeId,
  vibeId,
  songId,
  onThemeChange,
  onVibeChange,
  onSongChange,
  receivedFrom = null,
  onBackToReceived,
  onLinkCreated,
  onPreviewCard,
}: CreatorCardProps) {
  const [nameInput, setNameInput] = useState(initialName);
  const [recipientInput, setRecipientInput] = useState(initialRecipient);
  const [customMsgInput, setCustomMsgInput] = useState(initialCustomMessage);
  const [showCustomMsg, setShowCustomMsg] = useState(
    initialCustomMessage.length > 0
  );
  const [generated, setGenerated] = useState<{
    from: string;
    to: string;
    customMessage: string;
  } | null>(
    initialName
      ? {
          from: normalizeName(initialName),
          to: normalizeName(initialRecipient),
          customMessage: normalizeCustomMessage(initialCustomMessage),
        }
      : null
  );
  const [error, setError] = useState<string | null>(null);

  const shareUrl = generated
    ? buildPersonalizedUrl(generated.from, {
        to: generated.to,
        theme: themeId,
        vibe: vibeId,
        song: songId,
        customMessage: generated.customMessage,
      })
    : "";

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanedFrom = normalizeName(nameInput);
    const cleanedTo = normalizeName(recipientInput);
    const cleanedMsg = showCustomMsg
      ? normalizeCustomMessage(customMsgInput)
      : "";

    if (cleanedFrom.length < 2) {
      setError("Écris ton prénom (au moins 2 lettres) pour signer ta carte 😊");
      return;
    }

    setError(null);
    setGenerated({
      from: cleanedFrom,
      to: cleanedTo,
      customMessage: cleanedMsg,
    });
    onLinkCreated(cleanedFrom);
  };

  const handleEdit = () => {
    setGenerated(null);
    setError(null);
  };

  const handleThemePick = (nextTheme: CardThemeId) => {
    onThemeChange(nextTheme);
    onSongChange(CARD_THEMES[nextTheme].defaultMelody);
  };

  const previewSender = generated ? generated.from : nameInput;
  const previewRecipient = generated ? generated.to : recipientInput;
  const previewMessage = generated
    ? generated.customMessage
    : showCustomMsg
    ? customMsgInput
    : "";

  return (
    <motion.div
      key="creator-studio"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto grid w-full max-w-[460px] grid-cols-1 items-start gap-5 lg:max-w-5xl lg:grid-cols-12 lg:items-center lg:gap-10"
    >
      {/* Mobile-first : Aperçu en direct tout en haut sur smartphone, à droite sur ordinateur */}
      <aside
        aria-label="Aperçu en direct de ta carte"
        className="order-1 w-full lg:order-2 lg:col-span-6"
      >
        <div className="mb-2 flex items-center justify-between px-1">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-wider text-santa uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            Aperçu en direct
          </span>
          <span className="text-[11px] font-bold text-cocoa-soft/80">
            Modifie ci-dessous 👇
          </span>
        </div>

        <LuxuryCardVisual
          senderName={previewSender}
          recipientName={previewRecipient}
          themeId={themeId}
          vibeId={vibeId}
          customMessage={previewMessage}
          compact
        />
      </aside>

      {/* Formulaire tactile mobile-first */}
      <section className="fun-card order-2 w-full rounded-[26px] p-5 sm:p-7 lg:order-1 lg:col-span-6">
        {receivedFrom && onBackToReceived && (
          <button
            type="button"
            onClick={onBackToReceived}
            className="mb-4 inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-extrabold text-santa transition hover:bg-rose-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-santa"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Revoir la carte de {receivedFrom}</span>
          </button>
        )}

        <div className="mb-4">
          <h1 className="font-display text-2xl font-bold text-cocoa sm:text-[30px]">
            {generated
              ? "Ta carte est prête ! 🎉"
              : "Crée ta carte de Noël ! 🎄"}
          </h1>
          <p className="mt-1 text-sm font-semibold text-cocoa-soft">
            {generated
              ? "Envoie ce cadeau surprise sur WhatsApp, en Story ou par QR Code !"
              : "Personnalise ton style, ton mot et ta mélodie en quelques secondes."}
          </p>
        </div>

        {!generated ? (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Champ Prénom */}
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label
                  htmlFor="sender-name"
                  className="text-xs font-extrabold tracking-wide text-cocoa uppercase"
                >
                  Ton prénom / nom <span className="text-santa">*</span>
                </label>
                <span className="text-[11px] font-bold text-cocoa-soft/70 tabular-nums">
                  {nameInput.length}/{MAX_NAME_LENGTH}
                </span>
              </div>
              <input
                id="sender-name"
                name="senderName"
                type="text"
                autoComplete="name"
                maxLength={MAX_NAME_LENGTH}
                placeholder="Ex. Sarah, Lucas & Emma..."
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value);
                  if (error) setError(null);
                }}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "name-error" : undefined}
                className="min-h-[48px] w-full rounded-2xl border-2 border-cocoa/12 bg-snow/70 px-4 py-3 text-[16px] font-bold text-cocoa placeholder:font-semibold placeholder:text-cocoa-soft/45 transition focus:border-santa focus:bg-white focus:ring-4 focus:ring-santa/12 focus:outline-none"
              />
              {error && (
                <p
                  id="name-error"
                  role="alert"
                  className="mt-1.5 text-xs font-extrabold text-santa"
                >
                  {error}
                </p>
              )}
            </div>

            {/* Champ Destinataire optionnel */}
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label
                  htmlFor="recipient-name"
                  className="text-xs font-extrabold tracking-wide text-cocoa uppercase"
                >
                  Pour qui ? 🎁
                </label>
                <span className="text-[11px] font-bold text-cocoa-soft/65">
                  Facultatif
                </span>
              </div>
              <input
                id="recipient-name"
                name="recipientName"
                type="text"
                maxLength={MAX_NAME_LENGTH}
                placeholder="Ex. Maman, la team, Marie..."
                value={recipientInput}
                onChange={(e) => setRecipientInput(e.target.value)}
                className="min-h-[48px] w-full rounded-2xl border-2 border-cocoa/10 bg-snow/60 px-4 py-3 text-[16px] font-bold text-cocoa placeholder:font-semibold placeholder:text-cocoa-soft/45 transition focus:border-santa focus:bg-white focus:ring-4 focus:ring-santa/12 focus:outline-none"
              />
            </div>

            {/* Ton du message + option texte 100% libre */}
            <fieldset>
              <div className="mb-1.5 flex items-center justify-between">
                <legend className="text-xs font-extrabold tracking-wide text-cocoa uppercase">
                  Ton du message
                </legend>
                <button
                  type="button"
                  onClick={() => setShowCustomMsg((prev) => !prev)}
                  className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-extrabold text-santa transition hover:underline focus:outline-none"
                >
                  <PenLine className="h-3 w-3" />
                  <span>
                    {showCustomMsg
                      ? "Utiliser un modèle"
                      : "Écrire mon propre mot"}
                  </span>
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {VIBE_LIST.map((vibe) => {
                  const active = vibe.id === vibeId;
                  return (
                    <button
                      key={vibe.id}
                      type="button"
                      onClick={() => onVibeChange(vibe.id)}
                      aria-pressed={active}
                      className={`flex min-h-[46px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 px-2 py-2 text-center transition active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-santa ${
                        active
                          ? "border-santa bg-rose-50 text-santa shadow-xs"
                          : "border-cocoa/10 bg-snow/70 text-cocoa-soft hover:border-cocoa/25"
                      }`}
                    >
                      <span className="text-lg leading-none" aria-hidden="true">
                        {vibe.emoji}
                      </span>
                      <span className="mt-1 text-xs font-extrabold">
                        {vibe.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <AnimatePresence>
                {showCustomMsg && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.22 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-2.5">
                      <div className="mb-1 flex items-center justify-between">
                        <label
                          htmlFor="custom-message"
                          className="text-[11px] font-extrabold text-cocoa-soft"
                        >
                          Ton mot personnalisé ✨
                        </label>
                        <span className="text-[11px] font-bold text-cocoa-soft/70 tabular-nums">
                          {customMsgInput.length}/{MAX_CUSTOM_MESSAGE_LENGTH}
                        </span>
                      </div>
                      <textarea
                        id="custom-message"
                        name="customMessage"
                        rows={3}
                        maxLength={MAX_CUSTOM_MESSAGE_LENGTH}
                        placeholder="Écris ton message unique de Noël ici..."
                        value={customMsgInput}
                        onChange={(e) => setCustomMsgInput(e.target.value)}
                        className="w-full resize-none rounded-2xl border-2 border-santa/25 bg-white px-3.5 py-2.5 text-[16px] font-semibold text-cocoa placeholder:text-cocoa-soft/45 transition focus:border-santa focus:ring-4 focus:ring-santa/12 focus:outline-none"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </fieldset>

            {/* Choix de la couleur / thème */}
            <fieldset>
              <legend className="mb-1.5 text-xs font-extrabold tracking-wide text-cocoa uppercase">
                Ambiance
              </legend>
              <div className="grid grid-cols-3 gap-2">
                {THEME_LIST.map((item) => {
                  const active = item.id === themeId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleThemePick(item.id)}
                      aria-pressed={active}
                      style={
                        active
                          ? {
                              borderColor: item.titleColor,
                              backgroundColor: item.pillBg,
                              color: item.pillText,
                            }
                          : undefined
                      }
                      className={`flex min-h-[46px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 px-2 py-2 text-center transition active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-santa ${
                        active
                          ? "shadow-xs"
                          : "border-cocoa/10 bg-snow/70 text-cocoa-soft hover:border-cocoa/25"
                      }`}
                    >
                      <span className="text-lg leading-none" aria-hidden="true">
                        {item.emoji}
                      </span>
                      <span className="mt-1 text-xs font-extrabold">
                        {item.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Choix de la mélodie */}
            <fieldset>
              <legend className="mb-1.5 text-xs font-extrabold tracking-wide text-cocoa uppercase">
                Mélodie de Noël 🎵
              </legend>
              <div className="grid grid-cols-3 gap-2">
                {MELODY_LIST.map((melody) => {
                  const active = melody.id === songId;
                  return (
                    <button
                      key={melody.id}
                      type="button"
                      onClick={() => onSongChange(melody.id)}
                      aria-pressed={active}
                      className={`flex min-h-[40px] cursor-pointer items-center justify-center gap-1 rounded-xl border-2 px-2 py-1.5 text-[11px] font-extrabold transition active:scale-95 sm:text-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-santa ${
                        active
                          ? "border-amber-400 bg-amber-50 text-amber-900 shadow-xs"
                          : "border-cocoa/10 bg-snow/70 text-cocoa-soft hover:border-cocoa/25"
                      }`}
                    >
                      <span aria-hidden="true">{melody.emoji}</span>
                      <span className="truncate">{melody.label}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Gros CTA 3D fun */}
            <button
              type="submit"
              className="btn-fun-primary inline-flex min-h-[54px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-4 py-3.5 font-display text-base font-bold tracking-wide whitespace-nowrap sm:text-lg focus:outline-none focus-visible:ring-4 focus-visible:ring-santa/35"
            >
              <span>Créer mon cadeau magique !</span>
              <span aria-hidden="true">🎁</span>
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            {/* Récapitulatif modifiable */}
            <div className="flex items-center justify-between gap-2 rounded-2xl bg-rose-50/80 px-4 py-3 ring-1 ring-santa/15">
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold tracking-wide text-santa uppercase">
                  Signée par
                </p>
                <p className="truncate font-display text-lg font-bold text-cocoa">
                  {generated.from}
                  {generated.to && (
                    <span className="font-sans text-xs font-bold text-cocoa-soft">
                      {" "}
                      → {generated.to}
                    </span>
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={handleEdit}
                className="inline-flex min-h-[38px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-extrabold text-cocoa shadow-xs ring-1 ring-cocoa/10 transition hover:text-santa focus:outline-none focus-visible:ring-2 focus-visible:ring-santa"
              >
                <Pencil className="h-3.5 w-3.5" />
                <span>Modifier</span>
              </button>
            </div>

            <SharePanel
              senderName={generated.from}
              recipientName={generated.to}
              themeId={themeId}
              vibeId={vibeId}
              customMessage={generated.customMessage}
              shareUrl={shareUrl}
              onPreviewCard={() =>
                onPreviewCard({
                  from: generated.from,
                  to: generated.to,
                  theme: themeId,
                  vibe: vibeId,
                  song: songId,
                  customMessage: generated.customMessage,
                })
              }
            />
          </div>
        )}
      </section>
    </motion.div>
  );
}

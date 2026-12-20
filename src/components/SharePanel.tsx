import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Copy,
  Download,
  Gift,
  MessageCircle,
  QrCode,
  Share2,
  Smartphone,
} from "lucide-react";
import {
  canUseNativeShare,
  copyToClipboard,
  getWhatsAppShareUrl,
  shareNatively,
} from "../lib/shareUtils";
import {
  downloadCardAsPng,
  type ExportFormat,
} from "../lib/exportCardImage";
import type { CardThemeId, MessageVibeId } from "../lib/cardThemes";
import { QrCodeDrawer } from "./QrCodeDrawer";

interface SharePanelProps {
  senderName: string;
  recipientName?: string | null;
  themeId: CardThemeId;
  vibeId: MessageVibeId;
  customMessage?: string;
  shareUrl: string;
  onPreviewCard?: () => void;
  compact?: boolean;
}

export function SharePanel({
  senderName,
  recipientName,
  themeId,
  vibeId,
  customMessage = "",
  shareUrl,
  onPreviewCard,
  compact = false,
}: SharePanelProps) {
  const [copied, setCopied] = useState(false);
  const [downloadingFormat, setDownloadingFormat] =
    useState<ExportFormat | null>(null);
  const [showQr, setShowQr] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const nativeAvailable = canUseNativeShare();
  const whatsappUrl = getWhatsAppShareUrl(senderName, shareUrl, recipientName);

  const showTemporaryFeedback = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => {
      setFeedback((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  const handleCopy = async () => {
    const ok = await copyToClipboard(shareUrl);
    if (ok) {
      setCopied(true);
      showTemporaryFeedback("Lien copié ! Colle-le à tes proches 🎉");
      window.setTimeout(() => setCopied(false), 2400);
    } else {
      showTemporaryFeedback("Sélectionne le lien ci-dessus pour le copier.");
    }
  };

  const handleNativeShare = async () => {
    const result = await shareNatively(senderName, shareUrl, recipientName);
    if (result === "shared") {
      showTemporaryFeedback("Carte envoyée avec succès ! 🎄");
    } else if (result === "unavailable" || result === "error") {
      const ok = await copyToClipboard(shareUrl);
      if (ok) {
        setCopied(true);
        showTemporaryFeedback("Lien copié pour le partage ! ✨");
        window.setTimeout(() => setCopied(false), 2400);
      }
    }
  };

  const handleDownload = async (format: ExportFormat) => {
    if (downloadingFormat) return;
    setDownloadingFormat(format);
    try {
      await downloadCardAsPng({
        senderName,
        recipientName,
        themeId,
        vibeId,
        customMessage,
        format,
      });
      showTemporaryFeedback(
        format === "story"
          ? "Story 9:16 téléchargée ! Prête pour WhatsApp / Insta 📸"
          : "Carte PNG téléchargée ! ✨"
      );
    } catch {
      showTemporaryFeedback("Impossible de générer l'image sur ce navigateur.");
    } finally {
      setDownloadingFormat(null);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={compact ? "space-y-3" : "space-y-3.5"}
    >
      {/* Gros bouton WhatsApp en priorité absolue sur mobile */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-fun-whatsapp inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-2xl px-5 py-3 font-display text-base font-bold tracking-wide focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-400/40"
      >
        <MessageCircle className="h-5 w-5 shrink-0" />
        <span>Envoyer sur WhatsApp</span>
      </a>

      {/* Grille 2x2 tactile : Partager / Story 9:16 / Image PNG / QR Code */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={nativeAvailable ? handleNativeShare : handleCopy}
          className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-cocoa/10 bg-snow px-3 py-2.5 text-xs font-extrabold text-cocoa transition hover:border-santa/40 hover:bg-rose-50/70 active:scale-[0.98] sm:text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-santa"
        >
          {nativeAvailable ? (
            <>
              <Share2 className="h-4 w-4 shrink-0 text-santa" />
              <span>Partager</span>
            </>
          ) : copied ? (
            <>
              <Check className="h-4 w-4 shrink-0 text-pine" />
              <span className="text-pine">Copié !</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 shrink-0 text-santa" />
              <span>Copier</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => handleDownload("story")}
          disabled={downloadingFormat !== null}
          className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-cocoa/10 bg-snow px-3 py-2.5 text-xs font-extrabold text-cocoa transition hover:border-pink-400/50 hover:bg-pink-50/70 active:scale-[0.98] disabled:opacity-60 sm:text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-santa"
        >
          <Smartphone className="h-4 w-4 shrink-0 text-pink-600" />
          <span>
            {downloadingFormat === "story" ? "Export…" : "Story 9:16"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleDownload("card")}
          disabled={downloadingFormat !== null}
          className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-cocoa/10 bg-snow px-3 py-2.5 text-xs font-extrabold text-cocoa transition hover:border-pine/40 hover:bg-emerald-50/70 active:scale-[0.98] disabled:opacity-60 sm:text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-pine"
        >
          <Download className="h-4 w-4 shrink-0 text-pine" />
          <span>{downloadingFormat === "card" ? "Export…" : "Image PNG"}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowQr((prev) => !prev)}
          aria-expanded={showQr}
          className={`inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-xl border-2 px-3 py-2.5 text-xs font-extrabold transition active:scale-[0.98] sm:text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-santa ${
            showQr
              ? "border-santa bg-rose-50 text-santa"
              : "border-cocoa/10 bg-snow text-cocoa hover:border-cocoa/25"
          }`}
        >
          <QrCode className="h-4 w-4 shrink-0" />
          <span>{showQr ? "Masquer QR" : "QR Code"}</span>
        </button>
      </div>

      {/* Panneau QR Code instantané */}
      <AnimatePresence>
        {showQr && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <QrCodeDrawer
              shareUrl={shareUrl}
              senderName={senderName}
              themeId={themeId}
              onDownloaded={() =>
                showTemporaryFeedback("Étiquette QR Code téléchargée ! 🎁")
              }
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bouton tester le cadeau surprise */}
      {onPreviewCard && (
        <button
          type="button"
          onClick={onPreviewCard}
          className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-extrabold text-amber-900 transition hover:bg-amber-100 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          <Gift className="h-4 w-4 shrink-0 text-amber-600" />
          <span>Tester l&apos;ouverture du cadeau 🎁</span>
        </button>
      )}

      {/* Champ lien compact copiable */}
      <div className="flex items-center gap-2 rounded-xl border border-cocoa/10 bg-snow/80 p-1.5">
        <input
          id="share-url-field"
          name="shareUrl"
          type="text"
          readOnly
          value={shareUrl}
          aria-label="Lien personnalisé de votre carte"
          onFocus={(e) => e.currentTarget.select()}
          className="min-h-[38px] min-w-0 flex-1 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-cocoa-soft select-all focus:outline-none"
        />
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? "Lien copié" : "Copier le lien"}
          className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-white text-cocoa shadow-xs ring-1 ring-cocoa/10 transition hover:text-santa focus:outline-none focus-visible:ring-2 focus-visible:ring-santa"
        >
          {copied ? (
            <Check className="h-4 w-4 text-pine" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Retour d'état accessible */}
      <div aria-live="polite" className="min-h-[18px] text-center">
        {feedback && (
          <p className="text-xs font-extrabold text-pine">{feedback}</p>
        )}
      </div>
    </motion.div>
  );
}

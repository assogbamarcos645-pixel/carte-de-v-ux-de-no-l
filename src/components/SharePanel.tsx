import { useState } from "react";
import { motion } from "framer-motion";
import {
  Check,
  Copy,
  Eye,
  MessageCircle,
  Share2,
  Sparkles,
} from "lucide-react";
import {
  canUseNativeShare,
  copyToClipboard,
  getWhatsAppShareUrl,
  shareNatively,
} from "../lib/shareUtils";

interface SharePanelProps {
  senderName: string;
  shareUrl: string;
  onPreviewCard?: () => void;
  compact?: boolean;
}

export function SharePanel({
  senderName,
  shareUrl,
  onPreviewCard,
  compact = false,
}: SharePanelProps) {
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const nativeAvailable = canUseNativeShare();
  const whatsappUrl = getWhatsAppShareUrl(senderName, shareUrl);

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
      showTemporaryFeedback("Lien copié ! Il ne reste plus qu'à le coller.");
      window.setTimeout(() => setCopied(false), 2400);
    } else {
      showTemporaryFeedback("Sélectionnez le lien ci-dessus pour le copier.");
    }
  };

  const handleNativeShare = async () => {
    const result = await shareNatively(senderName, shareUrl);
    if (result === "shared") {
      showTemporaryFeedback("Votre carte a bien été partagée ✨");
    } else if (result === "unavailable" || result === "error") {
      const ok = await copyToClipboard(shareUrl);
      if (ok) {
        setCopied(true);
        showTemporaryFeedback(
          "Partage natif indisponible sur cet appareil — lien copié !"
        );
        window.setTimeout(() => setCopied(false), 2400);
      } else {
        showTemporaryFeedback("Utilisez WhatsApp ou le bouton Copier.");
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={compact ? "space-y-3" : "space-y-4"}
    >
      {/* Lien généré */}
      <div className="rounded-xl border border-gold/30 bg-[#050c1a]/75 p-3">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] text-gold uppercase">
            <Sparkles className="h-3 w-3" />
            Votre lien personnalisé
          </span>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            readOnly
            value={shareUrl}
            aria-label="Votre lien de carte de vœux personnalisé"
            onFocus={(e) => e.currentTarget.select()}
            className="min-w-0 flex-1 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-ivory/95 select-all focus:border-gold/60 focus:outline-none sm:text-[13px]"
          />
          <button
            type="button"
            onClick={handleCopy}
            title={copied ? "Lien copié" : "Copier le lien"}
            aria-label={copied ? "Lien copié" : "Copier le lien"}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gold/45 bg-gold/15 text-gold-bright transition hover:bg-gold/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            {copied ? (
              <Check className="h-4 w-4 text-emerald-300" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Boutons de partage */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1f9d55] to-[#167d43] px-4 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(22,125,67,0.38)] transition hover:-translate-y-0.5 hover:brightness-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
        >
          <MessageCircle className="h-4 w-4 shrink-0" />
          <span>Partager sur WhatsApp</span>
        </a>

        <button
          type="button"
          onClick={handleNativeShare}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gold/40 bg-white/[0.06] px-4 py-3 text-sm font-semibold text-ivory transition hover:-translate-y-0.5 hover:border-gold/70 hover:bg-gold/15 hover:text-gold-bright focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          <Share2 className="h-4 w-4 shrink-0 text-gold" />
          <span>{nativeAvailable ? "Partager" : "Partage / Copier"}</span>
        </button>
      </div>

      {/* Bouton de copie pleine largeur bien visible + aperçu */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-ivory/90 transition hover:border-gold/45 hover:bg-white/[0.09] hover:text-gold-bright focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-emerald-300" />
              <span className="text-emerald-200">Lien copié !</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 text-gold/85" />
              <span>Copier le lien</span>
            </>
          )}
        </button>

        {onPreviewCard && (
          <button
            type="button"
            onClick={onPreviewCard}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-gold/30 bg-crimson/25 px-4 py-2.5 text-sm font-medium text-ivory transition hover:border-gold/55 hover:bg-crimson/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <Eye className="h-4 w-4 text-gold-bright" />
            <span>Voir ma carte</span>
          </button>
        )}
      </div>

      {/* Confirmation accessible */}
      <div aria-live="polite" className="min-h-[18px] text-center">
        {feedback && (
          <p className="text-xs font-medium text-gold-bright">{feedback}</p>
        )}
      </div>
    </motion.div>
  );
}

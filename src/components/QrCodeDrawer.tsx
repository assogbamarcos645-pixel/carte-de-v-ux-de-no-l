import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download } from "lucide-react";
import { CARD_THEMES, type CardThemeId } from "../lib/cardThemes";
import { downloadQrCodePng } from "../lib/exportCardImage";

interface QrCodeDrawerProps {
  shareUrl: string;
  senderName: string;
  themeId: CardThemeId;
  onDownloaded?: () => void;
}

export function QrCodeDrawer({
  shareUrl,
  senderName,
  themeId,
  onDownloaded,
}: QrCodeDrawerProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const theme = CARD_THEMES[themeId];

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(shareUrl, {
      width: 240,
      margin: 2,
      color: {
        dark: "#2b1d19",
        light: "#ffffff",
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl(null);
      });
    return () => {
      active = false;
    };
  }, [shareUrl]);

  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      await downloadQrCodePng({ shareUrl, senderName, themeId });
      onDownloaded?.();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      style={{ borderColor: theme.cardBorder }}
      className="flex flex-col items-center gap-3 rounded-2xl border-2 bg-snow/90 p-4 text-center"
    >
      <p className="text-xs font-extrabold text-cocoa">
        Scanne avec un téléphone ou imprime sur un paquet cadeau 🎁
      </p>

      {qrDataUrl ? (
        <div className="rounded-2xl bg-white p-2.5 shadow-sm ring-1 ring-cocoa/10">
          <img
            src={qrDataUrl}
            alt={`QR Code de la carte de Noël de ${senderName}`}
            width={176}
            height={176}
            className="h-44 w-44 rounded-lg"
          />
        </div>
      ) : (
        <div className="flex h-44 w-44 items-center justify-center rounded-2xl bg-white text-xs font-bold text-cocoa-soft">
          Génération…
        </div>
      )}

      <button
        type="button"
        onClick={handleDownload}
        disabled={downloading}
        className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-extrabold text-cocoa shadow-xs ring-1 ring-cocoa/12 transition hover:text-santa active:scale-95 disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-santa"
      >
        <Download className="h-3.5 w-3.5 text-santa" />
        <span>
          {downloading ? "Préparation…" : "Télécharger l'étiquette QR Code"}
        </span>
      </button>
    </div>
  );
}

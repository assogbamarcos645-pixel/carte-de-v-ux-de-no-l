import QRCode from "qrcode";
import {
  CARD_THEMES,
  MESSAGE_VIBES,
  type CardThemeId,
  type MessageVibeId,
} from "./cardThemes";

export type ExportFormat = "card" | "story";

interface ExportCardOptions {
  senderName: string;
  recipientName?: string | null;
  themeId: CardThemeId;
  vibeId: MessageVibeId;
  customMessage?: string;
  format?: ExportFormat;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function slugifyName(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/**
 * Exporte la carte de vœux fun en PNG :
 * - format "card" : 1080x1350 (4:5 idéal post / WhatsApp)
 * - format "story" : 1080x1920 (9:16 idéal Statut WhatsApp / Instagram / TikTok)
 */
export async function downloadCardAsPng({
  senderName,
  recipientName,
  themeId,
  vibeId,
  customMessage = "",
  format = "card",
}: ExportCardOptions): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const isStory = format === "story";
  const width = 1080;
  const height = isStory ? 1920 : 1350;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const theme = CARD_THEMES[themeId];
  const vibe = MESSAGE_VIBES[vibeId];
  const messageText = customMessage.trim() || vibe.body;

  // Fond doux festif
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, theme.canvas.bgTop);
  bg.addColorStop(0.55, isStory ? "#fff8f0" : theme.canvas.bgBottom);
  bg.addColorStop(1, theme.canvas.bgTop);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Décoration de confettis & filigrane discret sur la Story
  if (isStory) {
    const confettiPalette = ["#e11d48", "#f59e0b", "#16a34a", "#0284c7", "#ec4899"];
    for (let i = 0; i < 42; i++) {
      const cx = ((i * 197) % (width - 80)) + 40;
      const cy = ((i * 313) % (height - 80)) + 40;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((i * 0.7) % Math.PI);
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = confettiPalette[i % confettiPalette.length];
      ctx.fillRect(-10, -5, 20, 10);
      ctx.restore();
    }

    ctx.textAlign = "center";
    ctx.fillStyle = theme.canvas.title;
    ctx.font = '700 34px "Fredoka", sans-serif';
    ctx.fillText("🎄 NOËL MAGIQUE 2026 ✨", width / 2, 165);
  }

  // Dimensions de la carte blanche centrale
  const cardX = 64;
  const cardY = isStory ? 250 : 64;
  const cardW = width - 128;
  const cardH = isStory ? 1380 : height - 128;

  // Carte blanche arrondie avec ombre
  ctx.save();
  ctx.shadowColor = "rgba(43, 29, 25, 0.14)";
  ctx.shadowBlur = 45;
  ctx.shadowOffsetY = 20;
  ctx.fillStyle = "#ffffff";
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 44);
  ctx.fill();
  ctx.restore();

  // Bandeau coloré supérieur
  const bannerH = 340;
  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardW, bannerH, 44);
  ctx.fillStyle = theme.canvas.banner;
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = theme.canvas.banner;
  ctx.fillRect(cardX, cardY + bannerH - 64, cardW, 64);

  // Filigrane discret "JOYEUX NOËL" au centre de la carte
  ctx.save();
  ctx.translate(width / 2, cardY + cardH * 0.64);
  ctx.rotate(-0.3);
  ctx.textAlign = "center";
  ctx.fillStyle = theme.canvas.title;
  ctx.globalAlpha = 0.055;
  ctx.font = '700 112px "Fredoka", sans-serif';
  ctx.fillText("JOYEUX NOËL", 0, 0);
  ctx.restore();

  // Emoji festif centré dans le bandeau
  ctx.textAlign = "center";
  ctx.font = "120px sans-serif";
  ctx.fillText(`${theme.emoji} ${vibe.emoji}`, width / 2, cardY + 175);

  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.font = '700 28px "Nunito", sans-serif';
  ctx.fillText("NOËL 2026  •  CARTE SURPRISE", width / 2, cardY + 278);

  // Destinataire optionnel
  let cursorY = cardY + bannerH + 92;
  if (recipientName) {
    ctx.fillStyle = "#64514b";
    ctx.font = '700 36px "Nunito", sans-serif';
    ctx.fillText(`Pour ${recipientName} 🎁`, width / 2, cursorY);
    cursorY += 96;
  } else {
    cursorY += 22;
  }

  // Titre joyeux
  ctx.fillStyle = theme.canvas.title;
  ctx.font = '700 92px "Fredoka", sans-serif';
  ctx.fillText(vibe.headline, width / 2, cursorY);

  // Corps du message
  cursorY += 86;
  ctx.fillStyle = theme.canvas.text;
  ctx.font = '600 36px "Nunito", sans-serif';
  const lines = wrapText(ctx, messageText, 780);
  for (const line of lines.slice(0, 7)) {
    ctx.fillText(line, width / 2, cursorY);
    cursorY += 56;
  }

  // Signature
  const sigY = cardY + cardH - 140;
  ctx.fillStyle = "#7a665f";
  ctx.font = '700 26px "Nunito", sans-serif';
  ctx.fillText(vibe.signoff, width / 2, sigY - 40);

  ctx.fillStyle = theme.canvas.title;
  ctx.font = '700 60px "Fredoka", sans-serif';
  ctx.fillText(`${senderName} ✨`, width / 2, sigY + 34);

  // Pied de Story
  if (isStory) {
    ctx.fillStyle = "#64514b";
    ctx.font = '700 30px "Nunito", sans-serif';
    ctx.fillText("Joyeuses fêtes de fin d'année ! 🎅🎁", width / 2, height - 120);
  }

  const safeName = slugifyName(senderName);
  const link = document.createElement("a");
  link.download = isStory
    ? `story-noel-${safeName || "carte"}.png`
    : `carte-noel-${safeName || "carte"}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

/**
 * Génère et télécharge une étiquette cadeau QR Code PNG prête à imprimer ou partager.
 */
export async function downloadQrCodePng({
  shareUrl,
  senderName,
  themeId,
}: {
  shareUrl: string;
  senderName: string;
  themeId: CardThemeId;
}): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const width = 900;
  const height = 1120;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const theme = CARD_THEMES[themeId];

  // Fond blanc festif avec bordure colorée
  ctx.fillStyle = "#fff8f0";
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.fillStyle = "#ffffff";
  drawRoundedRect(ctx, 48, 48, width - 96, height - 96, 40);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = theme.canvas.banner;
  ctx.stroke();
  ctx.restore();

  // Titre
  ctx.textAlign = "center";
  ctx.fillStyle = theme.canvas.title;
  ctx.font = '700 52px "Fredoka", sans-serif';
  ctx.fillText(`${theme.emoji} Cadeau Surprise !`, width / 2, 155);

  ctx.fillStyle = "#64514b";
  ctx.font = '700 28px "Nunito", sans-serif';
  ctx.fillText(`Scanne pour ouvrir le vœu de ${senderName}`, width / 2, 215);

  // Génère le QR Code sur un canvas dédié
  const qrCanvas = document.createElement("canvas");
  await QRCode.toCanvas(qrCanvas, shareUrl, {
    width: 560,
    margin: 2,
    color: {
      dark: "#2b1d19",
      light: "#ffffff",
    },
  });

  ctx.drawImage(qrCanvas, (width - 560) / 2, 265, 560, 560);

  // Pied d'étiquette
  ctx.fillStyle = theme.canvas.title;
  ctx.font = '700 34px "Fredoka", sans-serif';
  ctx.fillText("Joyeux Noël 2026 ✨", width / 2, 920);

  ctx.fillStyle = "#7a665f";
  ctx.font = '600 22px "Nunito", sans-serif';
  ctx.fillText("Ouvre ton appareil photo pour scanner 🎁", width / 2, 975);

  const safeName = slugifyName(senderName);
  const link = document.createElement("a");
  link.download = `qrcode-noel-${safeName || "cadeau"}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

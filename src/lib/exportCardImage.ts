import {
  CARD_THEMES,
  MESSAGE_VIBES,
  type CardThemeId,
  type MessageVibeId,
} from "./cardThemes";

interface ExportCardOptions {
  senderName: string;
  recipientName?: string | null;
  themeId: CardThemeId;
  vibeId: MessageVibeId;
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

/**
 * Exporte la carte de vœux fun en PNG (1080x1350 — format idéal mobile/WhatsApp/Stories).
 */
export async function downloadCardAsPng({
  senderName,
  recipientName,
  themeId,
  vibeId,
}: ExportCardOptions): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const width = 1080;
  const height = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const theme = CARD_THEMES[themeId];
  const vibe = MESSAGE_VIBES[vibeId];

  // Fond doux festif
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, theme.canvas.bgTop);
  bg.addColorStop(1, theme.canvas.bgBottom);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Carte blanche centrale arrondie
  ctx.save();
  ctx.shadowColor = "rgba(43, 29, 25, 0.14)";
  ctx.shadowBlur = 45;
  ctx.shadowOffsetY = 20;
  ctx.fillStyle = "#ffffff";
  drawRoundedRect(ctx, 64, 64, width - 128, height - 128, 44);
  ctx.fill();
  ctx.restore();

  // Bandeau coloré supérieur arrondi
  ctx.save();
  drawRoundedRect(ctx, 64, 64, width - 128, 340, 44);
  ctx.fillStyle = theme.canvas.banner;
  ctx.fill();
  ctx.restore();

  // Masque le bas arrondi du bandeau pour un bord droit net
  ctx.fillStyle = theme.canvas.banner;
  ctx.fillRect(64, 340, width - 128, 64);

  // Filigrane discret "JOYEUX NOËL" au centre de la carte exportée
  ctx.save();
  ctx.translate(width / 2, height * 0.62);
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
  ctx.fillText(`${theme.emoji} ${vibe.emoji}`, width / 2, 235);

  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.font = '700 28px "Nunito", sans-serif';
  ctx.fillText("NOËL 2026  •  CARTE SURPRISE", width / 2, 340);

  // Destinataire optionnel
  let cursorY = 490;
  if (recipientName) {
    ctx.fillStyle = "#64514b";
    ctx.font = '700 36px "Nunito", sans-serif';
    ctx.fillText(`Pour ${recipientName} 🎁`, width / 2, cursorY);
    cursorY += 95;
  } else {
    cursorY += 20;
  }

  // Titre joyeux
  ctx.fillStyle = theme.canvas.title;
  ctx.font = '700 94px "Fredoka", sans-serif';
  ctx.fillText(vibe.headline, width / 2, cursorY);

  // Corps du message
  cursorY += 86;
  ctx.fillStyle = theme.canvas.text;
  ctx.font = '600 36px "Nunito", sans-serif';
  const lines = wrapText(ctx, vibe.body, 780);
  for (const line of lines) {
    ctx.fillText(line, width / 2, cursorY);
    cursorY += 56;
  }

  // Signature
  const sigY = height - 210;
  ctx.fillStyle = "#7a665f";
  ctx.font = '700 26px "Nunito", sans-serif';
  ctx.fillText(vibe.signoff, width / 2, sigY - 40);

  ctx.fillStyle = theme.canvas.title;
  ctx.font = '700 62px "Fredoka", sans-serif';
  ctx.fillText(`${senderName} ✨`, width / 2, sigY + 34);

  const safeName = senderName
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const link = document.createElement("a");
  link.download = `noel-fun-${safeName || "carte"}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

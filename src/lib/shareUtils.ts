import {
  CARD_THEMES,
  type CardThemeId,
  type MessageVibeId,
  parseMelodyId,
  parseThemeId,
  parseVibeId,
} from "./cardThemes";
import type { MelodyId } from "./chimeAudio";

export const MAX_NAME_LENGTH = 60;
export const MAX_CUSTOM_MESSAGE_LENGTH = 220;

export interface CardUrlParams {
  from: string | null;
  to: string | null;
  theme: CardThemeId;
  vibe: MessageVibeId;
  song: MelodyId;
  customMessage: string;
}

export function normalizeName(raw: string): string {
  return raw.replace(/\s+/g, " ").trim().slice(0, MAX_NAME_LENGTH);
}

export function normalizeCustomMessage(raw: string): string {
  return raw.replace(/\s+/g, " ").trim().slice(0, MAX_CUSTOM_MESSAGE_LENGTH);
}

export function getCardParamsFromUrl(search?: string): CardUrlParams {
  const query =
    search ?? (typeof window !== "undefined" ? window.location.search : "");
  if (!query || query.length < 2) {
    return {
      from: null,
      to: null,
      theme: "santa",
      vibe: "classic",
      song: "jingle",
      customMessage: "",
    };
  }

  const params = new URLSearchParams(query);
  const rawFrom = params.get("from");
  const rawTo = params.get("to");
  const rawTheme = params.get("theme");
  const rawVibe = params.get("vibe");
  const rawSong = params.get("song");
  const rawMsg = params.get("msg");

  const from = rawFrom ? normalizeName(rawFrom) || null : null;
  const to = rawTo ? normalizeName(rawTo) || null : null;
  const theme = parseThemeId(rawTheme);
  const vibe = parseVibeId(rawVibe);
  const song = parseMelodyId(rawSong, theme);
  const customMessage = rawMsg ? normalizeCustomMessage(rawMsg) : "";

  return { from, to, theme, vibe, song, customMessage };
}

export function buildPersonalizedUrl(
  from: string,
  options?: {
    to?: string;
    theme?: CardThemeId;
    vibe?: MessageVibeId;
    song?: MelodyId;
    customMessage?: string;
  }
): string {
  const cleanedFrom = normalizeName(from);
  const cleanedTo = options?.to ? normalizeName(options.to) : "";
  const theme = options?.theme ?? "santa";
  const vibe = options?.vibe ?? "classic";
  const song = options?.song ?? CARD_THEMES[theme].defaultMelody;
  const cleanedMsg = options?.customMessage
    ? normalizeCustomMessage(options.customMessage)
    : "";

  const params = new URLSearchParams();
  if (cleanedFrom) params.set("from", cleanedFrom);
  if (cleanedTo) params.set("to", cleanedTo);
  if (theme !== "santa") params.set("theme", theme);
  if (vibe !== "classic") params.set("vibe", vibe);
  if (song !== CARD_THEMES[theme].defaultMelody) params.set("song", song);
  if (cleanedMsg) params.set("msg", cleanedMsg);

  const queryString = params.toString();

  if (typeof window === "undefined") {
    return queryString ? `?${queryString}` : "";
  }
  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  return queryString ? `${baseUrl}?${queryString}` : baseUrl;
}

export function buildShareText(
  senderName: string,
  recipientName?: string | null
): string {
  if (recipientName) {
    return `🎁 ${senderName} t'a envoyé un cadeau de Noël surprise pour ${recipientName} ! Ouvre-le vite avec le son 🎄✨ :`;
  }
  return `🎁 ${senderName} t'a envoyé un cadeau de Noël surprise ! Ouvre-le vite avec le son 🎄✨ :`;
}

export function getWhatsAppShareUrl(
  senderName: string,
  url: string,
  recipientName?: string | null
): string {
  const message = `${buildShareText(senderName, recipientName)}\n${url}`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback ci-dessous
    }
  }

  if (typeof document === "undefined") return false;
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.left = "-9999px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function canUseNativeShare(): boolean {
  return (
    typeof navigator !== "undefined" && typeof navigator.share === "function"
  );
}

export type NativeShareResult = "shared" | "cancelled" | "unavailable" | "error";

export async function shareNatively(
  senderName: string,
  url: string,
  recipientName?: string | null
): Promise<NativeShareResult> {
  if (!canUseNativeShare()) return "unavailable";
  try {
    await navigator.share({
      title: `🎁 Joyeux Noël de la part de ${senderName} !`,
      text: buildShareText(senderName, recipientName),
      url,
    });
    return "shared";
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      return "cancelled";
    }
    return "error";
  }
}

export const CHRISTMAS_MESSAGE =
  "Joyeux Noël ! Que la magie de Noël remplisse ton cœur de joie, de paix et de bonheur. Que cette période soit remplie de beaux moments avec ceux que tu aimes. Que la nouvelle année t'apporte santé, réussite, prospérité et de nouvelles raisons de sourire. ✨ Joyeux Noël et excellentes fêtes !";

export const MAX_NAME_LENGTH = 60;

/**
 * Nettoie un prénom/nom saisi par l'utilisateur (trim + espaces multiples réduits).
 */
export function normalizeName(raw: string): string {
  return raw.replace(/\s+/g, " ").trim().slice(0, MAX_NAME_LENGTH);
}

/**
 * Lit le paramètre ?from= de l'URL et le décode en toute sécurité avec decodeURIComponent().
 */
export function getSenderFromUrl(search?: string): string | null {
  const query =
    search ?? (typeof window !== "undefined" ? window.location.search : "");
  if (!query || query.length < 2) return null;

  const trimmed = query.startsWith("?") ? query.slice(1) : query;
  const pairs = trimmed.split("&");

  for (const pair of pairs) {
    const eqIndex = pair.indexOf("=");
    if (eqIndex === -1) continue;
    const rawKey = pair.slice(0, eqIndex);
    const rawValue = pair.slice(eqIndex + 1);

    let key = rawKey;
    try {
      key = decodeURIComponent(rawKey);
    } catch {
      continue;
    }

    if (key.toLowerCase() === "from") {
      if (!rawValue) return null;
      const plusNormalized = rawValue.replace(/\+/g, " ");
      try {
        const decoded = decodeURIComponent(plusNormalized);
        const cleaned = normalizeName(decoded);
        return cleaned.length > 0 ? cleaned : null;
      } catch {
        const cleaned = normalizeName(plusNormalized);
        return cleaned.length > 0 ? cleaned : null;
      }
    }
  }

  return null;
}

/**
 * Construit l'URL personnalisée sur le domaine courant avec encodeURIComponent().
 */
export function buildPersonalizedUrl(name: string): string {
  const cleaned = normalizeName(name);
  if (typeof window === "undefined") {
    return `?from=${encodeURIComponent(cleaned)}`;
  }
  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  if (!cleaned) return baseUrl;
  return `${baseUrl}?from=${encodeURIComponent(cleaned)}`;
}

/**
 * Construit le texte d'accompagnement chaleureux pour le partage.
 */
export function buildShareText(senderName: string): string {
  return `🎄 ${senderName} t'envoie une merveilleuse carte de vœux de Noël ! ✨ Ouvre ton message magique ici :`;
}

/**
 * Construit le lien de partage WhatsApp officiel.
 */
export function getWhatsAppShareUrl(senderName: string, url: string): string {
  const message = `${buildShareText(senderName)}\n${url}`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

/**
 * Copie un texte dans le presse-papiers avec fallback fiable.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall back to execCommand below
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
  return typeof navigator !== "undefined" && typeof navigator.share === "function";
}

export type NativeShareResult = "shared" | "cancelled" | "unavailable" | "error";

export async function shareNatively(
  senderName: string,
  url: string
): Promise<NativeShareResult> {
  if (!canUseNativeShare()) return "unavailable";
  try {
    await navigator.share({
      title: `Joyeux Noël de la part de ${senderName} !`,
      text: buildShareText(senderName),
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

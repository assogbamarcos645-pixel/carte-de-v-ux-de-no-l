import type { MelodyId } from "./chimeAudio";

export type CardThemeId = "santa" | "tree" | "frost";
export type MessageVibeId = "classic" | "funny" | "love";

export interface CardTheme {
  id: CardThemeId;
  name: string;
  emoji: string;
  defaultMelody: MelodyId;
  badgeText: string;
  bannerBg: string;
  cardBorder: string;
  pillBg: string;
  pillText: string;
  titleColor: string;
  accentColor: string;
  giftBoxBg: string;
  giftRibbon: string;
  canvas: {
    bgTop: string;
    bgBottom: string;
    banner: string;
    accent: string;
    title: string;
    text: string;
  };
}

export interface MessageVibe {
  id: MessageVibeId;
  label: string;
  emoji: string;
  headline: string;
  body: string;
  signoff: string;
}

export interface MelodyOption {
  id: MelodyId;
  label: string;
  emoji: string;
}

export const MELODY_LIST: MelodyOption[] = [
  { id: "jingle", label: "Jingle", emoji: "🔔" },
  { id: "merry", label: "Noël Festif", emoji: "🎶" },
  { id: "silent", label: "Douce Nuit", emoji: "🌙" },
];

export const MESSAGE_VIBES: Record<MessageVibeId, MessageVibe> = {
  classic: {
    id: "classic",
    label: "Magique",
    emoji: "✨",
    headline: "Joyeux Noël !",
    body: "Que la magie de Noël remplisse ton cœur de joie, de rires et de beaux moments avec ceux que tu aimes. Je te souhaite une nouvelle année lumineuse, pleine de santé et de belles surprises !",
    signoff: "Plein de magie de la part de",
  },
  funny: {
    id: "funny",
    label: "Rigolo",
    emoji: "🤣",
    headline: "Ho Ho Ho !",
    body: "Joyeux Noël ! Je te souhaite zéro régime, des montagnes de chocolat, des cadeaux qui déchirent et assez de bonne humeur pour tenir toute l'année sans râler (ou presque) !",
    signoff: "Ton lutin préféré,",
  },
  love: {
    id: "love",
    label: "Amour",
    emoji: "🥰",
    headline: "Joyeux Noël !",
    body: "En cette période magique, je voulais juste te dire à quel point tu comptes pour moi. Je t'envoie mille câlins, des tonnes de bonheur et tout l'amour du monde pour Noël et la nouvelle année !",
    signoff: "Avec tout mon amour,",
  },
};

export const VIBE_LIST: MessageVibe[] = [
  MESSAGE_VIBES.classic,
  MESSAGE_VIBES.funny,
  MESSAGE_VIBES.love,
];

export const CARD_THEMES: Record<CardThemeId, CardTheme> = {
  santa: {
    id: "santa",
    name: "Père Noël",
    emoji: "🎅",
    defaultMelody: "jingle",
    badgeText: "Édition Père Noël",
    bannerBg: "linear-gradient(135deg, #f43f5e 0%, #e11d48 55%, #be123c 100%)",
    cardBorder: "#fecdd3",
    pillBg: "#ffe4e6",
    pillText: "#be123c",
    titleColor: "#e11d48",
    accentColor: "#f59e0b",
    giftBoxBg: "linear-gradient(145deg, #f43f5e 0%, #be123c 100%)",
    giftRibbon: "#fbbf24",
    canvas: {
      bgTop: "#fff1f2",
      bgBottom: "#ffffff",
      banner: "#e11d48",
      accent: "#f59e0b",
      title: "#e11d48",
      text: "#2b1d19",
    },
  },
  tree: {
    id: "tree",
    name: "Sapin",
    emoji: "🎄",
    defaultMelody: "merry",
    badgeText: "Édition Sapin Magique",
    bannerBg: "linear-gradient(135deg, #22c55e 0%, #15803d 60%, #166534 100%)",
    cardBorder: "#bbf7d0",
    pillBg: "#dcfce7",
    pillText: "#166534",
    titleColor: "#15803d",
    accentColor: "#e11d48",
    giftBoxBg: "linear-gradient(145deg, #22c55e 0%, #166534 100%)",
    giftRibbon: "#f43f5e",
    canvas: {
      bgTop: "#f0fdf4",
      bgBottom: "#ffffff",
      banner: "#15803d",
      accent: "#f59e0b",
      title: "#15803d",
      text: "#1f2922",
    },
  },
  frost: {
    id: "frost",
    name: "Neige",
    emoji: "❄️",
    defaultMelody: "silent",
    badgeText: "Édition Neige Féerique",
    bannerBg: "linear-gradient(135deg, #38bdf8 0%, #0284c7 55%, #1d4ed8 100%)",
    cardBorder: "#bae6fd",
    pillBg: "#e0f2fe",
    pillText: "#0369a1",
    titleColor: "#0284c7",
    accentColor: "#f59e0b",
    giftBoxBg: "linear-gradient(145deg, #38bdf8 0%, #1d4ed8 100%)",
    giftRibbon: "#fde047",
    canvas: {
      bgTop: "#f0f9ff",
      bgBottom: "#ffffff",
      banner: "#0284c7",
      accent: "#f59e0b",
      title: "#0284c7",
      text: "#1e293b",
    },
  },
};

export const THEME_LIST: CardTheme[] = [
  CARD_THEMES.santa,
  CARD_THEMES.tree,
  CARD_THEMES.frost,
];

export function parseThemeId(raw?: string | null): CardThemeId {
  if (raw === "tree" || raw === "pine" || raw === "emerald") return "tree";
  if (raw === "frost" || raw === "midnight") return "frost";
  return "santa";
}

export function parseVibeId(raw?: string | null): MessageVibeId {
  if (raw === "funny" || raw === "love" || raw === "classic") return raw;
  return "classic";
}

export function parseMelodyId(
  raw: string | null | undefined,
  fallbackTheme: CardThemeId
): MelodyId {
  if (raw === "jingle" || raw === "merry" || raw === "silent") return raw;
  return CARD_THEMES[fallbackTheme].defaultMelody;
}

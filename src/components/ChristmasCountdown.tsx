import { useEffect, useState } from "react";

interface CountdownInfo {
  emoji: string;
  label: string;
  highlight: boolean;
}

function computeHolidayCountdown(now: Date): CountdownInfo {
  const year = now.getFullYear();
  const month = now.getMonth(); // 0 = Jan, 11 = Dec
  const day = now.getDate();

  // Jour de Noël (25 décembre)
  if (month === 11 && day === 25) {
    return {
      emoji: "🎉",
      label: "C'est Noël aujourd'hui !",
      highlight: true,
    };
  }

  // Jour de l'An (1er janvier)
  if (month === 0 && day === 1) {
    return {
      emoji: "🎆",
      label: `Bonne Année ${year} !`,
      highlight: true,
    };
  }

  // Entre le 26 et le 31 décembre : compte à rebours du Nouvel An
  if (month === 11 && day > 25) {
    const newYear = new Date(year + 1, 0, 1, 0, 0, 0);
    const diffMs = newYear.getTime() - now.getTime();
    const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    return {
      emoji: "🥂",
      label:
        daysLeft === 1
          ? `Nouvel An ${year + 1} demain !`
          : `J-${daysLeft} avant ${year + 1}`,
      highlight: false,
    };
  }

  // Avant le 25 décembre : compte à rebours de Noël
  const christmas = new Date(year, 11, 25, 0, 0, 0);
  const diffMs = christmas.getTime() - now.getTime();
  const hoursLeft = Math.ceil(diffMs / (1000 * 60 * 60));

  if (hoursLeft <= 24) {
    return {
      emoji: "🎅",
      label:
        hoursLeft <= 1
          ? "Noël dans moins d'1h !"
          : `Noël dans ${hoursLeft}h !`,
      highlight: true,
    };
  }

  const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return {
    emoji: "⏳",
    label: `J-${daysLeft} avant Noël`,
    highlight: daysLeft <= 7,
  };
}

export function ChristmasCountdown() {
  const [info, setInfo] = useState<CountdownInfo>(() =>
    computeHolidayCountdown(new Date())
  );

  useEffect(() => {
    const interval = window.setInterval(() => {
      setInfo(computeHolidayCountdown(new Date()));
    }, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-extrabold tracking-wide shadow-xs transition sm:text-xs ${
        info.highlight
          ? "bg-amber-100 text-amber-900 ring-1 ring-amber-300/80"
          : "bg-white/90 text-cocoa-soft ring-1 ring-cocoa/10"
      }`}
    >
      <span aria-hidden="true">{info.emoji}</span>
      <span>{info.label}</span>
    </span>
  );
}

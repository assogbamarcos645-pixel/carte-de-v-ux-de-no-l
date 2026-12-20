import type { CSSProperties } from "react";

const BULB_COUNT = 16;

export function FairyLights() {
  const bulbs = Array.from({ length: BULB_COUNT }, (_, i) => {
    const t = i / (BULB_COUNT - 1);
    const x = 3 + t * 94;
    // Double guirlande légèrement incurvée
    const arch = Math.sin(t * Math.PI * 2);
    const y = 14 + Math.abs(arch) * 18;
    const isWarm = i % 3 !== 1;
    const color = isWarm ? "#ffe5a3" : i % 6 === 1 ? "#ffd08c" : "#f7a8a8";
    const glow = isWarm
      ? "rgba(255, 214, 122, 0.75)"
      : i % 6 === 1
      ? "rgba(245, 179, 86, 0.65)"
      : "rgba(229, 83, 96, 0.55)";
    const style = {
      "--twinkle-duration": `${2.6 + (i % 5) * 0.55}s`,
      "--twinkle-delay": `${(i * 0.37) % 3}s`,
    } as CSSProperties;

    return { x, y, color, glow, style, key: i };
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-20 h-14 overflow-hidden select-none"
    >
      <svg
        viewBox="0 0 100 44"
        preserveAspectRatio="none"
        className="h-full w-full opacity-55"
      >
        <path
          d="M 0 10 Q 25 36 50 12 Q 75 36 100 10"
          fill="none"
          stroke="rgba(230, 195, 115, 0.32)"
          strokeWidth="0.28"
        />
      </svg>

      {bulbs.map(({ x, y, color, glow, style, key }) => (
        <span
          key={key}
          style={{
            left: `${x}%`,
            top: `${(y / 44) * 100}%`,
            ...style,
          }}
          className="bulb-twinkle absolute -translate-x-1/2 -translate-y-1/2 hidden sm:block"
        >
          <span
            className="block h-2 w-2 rounded-full"
            style={{
              backgroundColor: color,
              boxShadow: `0 0 10px 3px ${glow}, 0 0 22px 6px rgba(230, 195, 115, 0.25)`,
            }}
          />
        </span>
      ))}

      {/* Version mobile épurée */}
      {bulbs
        .filter((_, idx) => idx % 2 === 0)
        .map(({ x, y, color, glow, style, key }) => (
          <span
            key={`m-${key}`}
            style={{
              left: `${x}%`,
              top: `${(y / 44) * 100}%`,
              ...style,
            }}
            className="bulb-twinkle absolute -translate-x-1/2 -translate-y-1/2 sm:hidden"
          >
            <span
              className="block h-1.5 w-1.5 rounded-full"
              style={{
                backgroundColor: color,
                boxShadow: `0 0 8px 2.5px ${glow}`,
              }}
            />
          </span>
        ))}
    </div>
  );
}

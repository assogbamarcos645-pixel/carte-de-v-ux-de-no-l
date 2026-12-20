import { VolumeX } from "lucide-react";

interface SoundToggleProps {
  isPlaying: boolean;
  needsTapToUnlock?: boolean;
  onToggle: () => void;
}

export function SoundToggle({
  isPlaying,
  needsTapToUnlock = false,
  onToggle,
}: SoundToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isPlaying}
      aria-label={
        isPlaying
          ? "Couper la musique de Noël"
          : "Activer la musique de Noël"
      }
      className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full px-3.5 py-2 text-xs font-extrabold shadow-xs transition active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-santa ${
        isPlaying
          ? "bg-white text-santa ring-2 ring-santa/20"
          : needsTapToUnlock
          ? "animate-pulse bg-amber-100 text-amber-900 ring-2 ring-amber-400/50"
          : "bg-white/90 text-cocoa-soft ring-1 ring-cocoa/12"
      }`}
    >
      {isPlaying ? (
        <>
          <span
            aria-hidden="true"
            className="flex h-3.5 items-end gap-[2.5px]"
          >
            <span
              className="sound-bar h-3 w-[2.5px] rounded-full bg-santa"
              style={{ animationDelay: "0ms" }}
            />
            <span
              className="sound-bar h-3.5 w-[2.5px] rounded-full bg-gold"
              style={{ animationDelay: "150ms" }}
            />
            <span
              className="sound-bar h-2.5 w-[2.5px] rounded-full bg-pine"
              style={{ animationDelay: "300ms" }}
            />
          </span>
          <span>Musique ON</span>
        </>
      ) : (
        <>
          <VolumeX className="h-4 w-4" />
          <span>{needsTapToUnlock ? "Son 🎶" : "Son OFF"}</span>
        </>
      )}
    </button>
  );
}

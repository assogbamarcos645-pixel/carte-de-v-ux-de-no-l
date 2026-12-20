import { Volume2, VolumeX } from "lucide-react";

interface SoundToggleProps {
  isPlaying: boolean;
  onToggle: () => void;
}

export function SoundToggle({ isPlaying, onToggle }: SoundToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isPlaying}
      aria-label={isPlaying ? "Couper l'ambiance musicale de Noël" : "Activer l'ambiance musicale de Noël"}
      className="glass-subtle group fixed top-4 right-4 z-40 inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium tracking-wide text-ivory/90 transition hover:border-gold/55 hover:text-gold-bright focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/80"
    >
      {isPlaying ? (
        <>
          <Volume2 className="h-3.5 w-3.5 text-gold" />
          <span className="hidden sm:inline">Carillons doux</span>
        </>
      ) : (
        <>
          <VolumeX className="h-3.5 w-3.5 text-ivory/70 transition group-hover:text-gold" />
          <span className="hidden sm:inline">Ambiance</span>
        </>
      )}
    </button>
  );
}

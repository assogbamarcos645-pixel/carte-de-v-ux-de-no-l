import { useEffect, useRef } from "react";

interface Snowflake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  speedX: number;
  phase: number;
  opacity: number;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  life: number;
  maxLife: number;
  w: number;
  h: number;
  color: string;
}

interface WinterAtmosphereProps {
  /** Incrémenter pour lancer une pluie de confettis joyeux ! */
  burstKey?: number;
}

const CONFETTI_COLORS = [
  "#e11d48", // Rouge Père Noël
  "#f59e0b", // Or étoile
  "#16a34a", // Vert sapin
  "#0284c7", // Bleu neige
  "#ec4899", // Rose festif
  "#facc15", // Jaune brillant
];

export function WinterAtmosphere({ burstKey = 0 }: WinterAtmosphereProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const burstRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (burstKey > 0 && burstRef.current) {
      burstRef.current();
    }
  }, [burstKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const isMobile = width < 640;
    const snowCount = isMobile ? 26 : 48;

    const flakes: Snowflake[] = Array.from({ length: snowCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 3.2 + 1.8,
      speedY: Math.random() * 0.7 + 0.35,
      speedX: Math.random() * 0.35 - 0.175,
      phase: Math.random() * Math.PI * 2,
      opacity: Math.random() * 0.55 + 0.3,
    }));

    const confetti: ConfettiPiece[] = [];

    const spawnBurst = () => {
      if (prefersReducedMotion) return;
      const originX = width * 0.5;
      const originY = height * 0.42;
      const count = isMobile ? 55 : 90;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const speed = 2.5 + Math.random() * 7.5;
        confetti.push({
          x: originX + (Math.random() - 0.5) * 30,
          y: originY + (Math.random() - 0.5) * 20,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.6,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.25,
          life: 0,
          maxLife: 75 + Math.random() * 55,
          w: Math.random() * 7 + 5,
          h: Math.random() * 4 + 3,
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        });
      }
    };

    burstRef.current = spawnBurst;

    let rafId = 0;
    let isPaused = document.hidden;

    const renderFrame = () => {
      if (isPaused) return;
      ctx.clearRect(0, 0, width, height);

      // Flocons blancs joyeux
      for (const f of flakes) {
        if (!prefersReducedMotion) {
          f.phase += 0.016;
          f.y += f.speedY;
          f.x += f.speedX + Math.sin(f.phase) * 0.35;

          if (f.y > height + 10) {
            f.y = -10;
            f.x = Math.random() * width;
          }
          if (f.x > width + 10) f.x = -10;
          if (f.x < -10) f.x = width + 10;
        }

        ctx.beginPath();
        ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Confettis colorés rebondissants
      if (!prefersReducedMotion) {
        for (let i = confetti.length - 1; i >= 0; i--) {
          const c = confetti[i];
          c.life += 1;
          c.x += c.vx;
          c.y += c.vy;
          c.vx *= 0.975;
          c.vy = c.vy * 0.975 + 0.14;
          c.rot += c.vrot;

          const progress = c.life / c.maxLife;
          if (progress >= 1) {
            confetti.splice(i, 1);
            continue;
          }

          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.rotate(c.rot);
          ctx.globalAlpha = Math.max(0, 1 - progress * progress);
          ctx.fillStyle = c.color;
          ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
          ctx.restore();
        }

        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const handleVisibilityChange = () => {
      isPaused = document.hidden;
      if (!isPaused && !prefersReducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    renderFrame();

    return () => {
      burstRef.current = null;
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 h-full w-full"
    />
  );
}

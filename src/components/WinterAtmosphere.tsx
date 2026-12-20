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

interface AmbientConfetti {
  x: number;
  y: number;
  speedY: number;
  speedX: number;
  phase: number;
  rot: number;
  vrot: number;
  w: number;
  h: number;
  color: string;
  opacity: number;
}

interface BurstConfetti {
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
  /** Incrémenter pour déclencher un jet supplémentaire de confettis */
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
    const snowCount = isMobile ? 22 : 38;
    const ambientConfettiCount = isMobile ? 20 : 34;

    const flakes: Snowflake[] = Array.from({ length: snowCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 3 + 1.6,
      speedY: Math.random() * 0.65 + 0.3,
      speedX: Math.random() * 0.3 - 0.15,
      phase: Math.random() * Math.PI * 2,
      opacity: Math.random() * 0.5 + 0.3,
    }));

    // Confettis festifs qui tombent automatiquement en continu
    const ambientConfetti: AmbientConfetti[] = Array.from(
      { length: ambientConfettiCount },
      () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        speedY: Math.random() * 1.1 + 0.65,
        speedX: Math.random() * 0.5 - 0.25,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.08,
        w: Math.random() * 6 + 4.5,
        h: Math.random() * 3.5 + 2.5,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        opacity: Math.random() * 0.45 + 0.35,
      })
    );

    const burstConfetti: BurstConfetti[] = [];

    const spawnBurst = (originX = width * 0.5, originY = height * 0.36) => {
      if (prefersReducedMotion) return;
      const count = isMobile ? 48 : 80;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const speed = 2.4 + Math.random() * 7.2;
        burstConfetti.push({
          x: originX + (Math.random() - 0.5) * 32,
          y: originY + (Math.random() - 0.5) * 20,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.6,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.24,
          life: 0,
          maxLife: 75 + Math.random() * 50,
          w: Math.random() * 7 + 5,
          h: Math.random() * 4 + 3,
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        });
      }
    };

    burstRef.current = () => spawnBurst();

    // Explosion automatique dès l'arrivée + salve douce périodique
    if (!prefersReducedMotion) {
      spawnBurst(width * 0.5, height * 0.28);
    }

    const autoBurstInterval = window.setInterval(() => {
      if (!document.hidden && !prefersReducedMotion) {
        const rx = width * (0.25 + Math.random() * 0.5);
        const ry = height * (0.18 + Math.random() * 0.22);
        spawnBurst(rx, ry);
      }
    }, 6500);

    let rafId = 0;
    let isPaused = document.hidden;

    const renderFrame = () => {
      if (isPaused) return;
      ctx.clearRect(0, 0, width, height);

      // Flocons blancs
      for (const f of flakes) {
        if (!prefersReducedMotion) {
          f.phase += 0.015;
          f.y += f.speedY;
          f.x += f.speedX + Math.sin(f.phase) * 0.32;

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

      // Pluie automatique de confettis colorés
      for (const c of ambientConfetti) {
        if (!prefersReducedMotion) {
          c.phase += 0.024;
          c.y += c.speedY;
          c.x += c.speedX + Math.sin(c.phase) * 0.55;
          c.rot += c.vrot;

          if (c.y > height + 12) {
            c.y = -12;
            c.x = Math.random() * width;
          }
          if (c.x > width + 12) c.x = -12;
          if (c.x < -12) c.x = width + 12;
        }

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.globalAlpha = c.opacity;
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }

      // Explosions festives de confettis
      if (!prefersReducedMotion) {
        for (let i = burstConfetti.length - 1; i >= 0; i--) {
          const b = burstConfetti[i];
          b.life += 1;
          b.x += b.vx;
          b.y += b.vy;
          b.vx *= 0.975;
          b.vy = b.vy * 0.975 + 0.14;
          b.rot += b.vrot;

          const progress = b.life / b.maxLife;
          if (progress >= 1) {
            burstConfetti.splice(i, 1);
            continue;
          }

          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(b.rot);
          ctx.globalAlpha = Math.max(0, 1 - progress * progress);
          ctx.fillStyle = b.color;
          ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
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
      window.clearInterval(autoBurstInterval);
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

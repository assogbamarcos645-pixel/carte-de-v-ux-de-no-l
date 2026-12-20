import { useEffect, useRef } from "react";

interface Snowflake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  speedX: number;
  phase: number;
  opacity: number;
  layer: number;
}

interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  color: string;
}

interface Sparkle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  isBurst: boolean;
}

interface WinterAtmosphereProps {
  /** Incrémenter pour déclencher un jet de poussière d'étoiles dorées */
  burstKey?: number;
}

const SPARKLE_COLORS = ["#fff4cf", "#f3d586", "#e6c373", "#d49f3a", "#ffffff"];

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

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const prefersReducedMotion = mediaQuery.matches;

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
    const snowCount = isMobile ? 55 : 105;
    const starCount = isMobile ? 28 : 56;

    const snowflakes: Snowflake[] = Array.from({ length: snowCount }, () => {
      const layer = Math.random() < 0.55 ? 0 : Math.random() < 0.85 ? 1 : 2;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: layer === 0 ? Math.random() * 1.3 + 0.6 : layer === 1 ? Math.random() * 1.9 + 1.3 : Math.random() * 2.6 + 2.1,
        speedY: layer === 0 ? Math.random() * 0.4 + 0.25 : layer === 1 ? Math.random() * 0.65 + 0.48 : Math.random() * 0.9 + 0.72,
        speedX: Math.random() * 0.35 - 0.175,
        phase: Math.random() * Math.PI * 2,
        opacity: layer === 0 ? Math.random() * 0.35 + 0.25 : layer === 1 ? Math.random() * 0.45 + 0.35 : Math.random() * 0.3 + 0.22,
        layer,
      };
    });

    const stars: Star[] = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.65,
      r: Math.random() * 1.6 + 0.6,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.025 + 0.008,
      color: Math.random() < 0.65 ? "#fff4cf" : "#e8c675",
    }));

    const sparkles: Sparkle[] = [];

    const spawnAmbientSparkle = () => {
      sparkles.push({
        x: Math.random() * width,
        y: height * (0.35 + Math.random() * 0.65),
        vx: (Math.random() - 0.5) * 0.35,
        vy: -(Math.random() * 0.5 + 0.2),
        life: 0,
        maxLife: 110 + Math.random() * 120,
        size: Math.random() * 2.4 + 1,
        color: SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)],
        isBurst: false,
      });
    };

    const spawnBurst = () => {
      if (prefersReducedMotion) return;
      const originX = width * 0.5;
      const originY = height * 0.45;
      const count = isMobile ? 42 : 76;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const speed = 1.6 + Math.random() * 5.2;
        sparkles.push({
          x: originX + (Math.random() - 0.5) * 40,
          y: originY + (Math.random() - 0.5) * 24,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          life: 0,
          maxLife: 65 + Math.random() * 55,
          size: Math.random() * 3.2 + 1.4,
          color: SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)],
          isBurst: true,
        });
      }
    };

    burstRef.current = spawnBurst;

    let pointerOffset = 0;
    const handlePointerMove = (e: PointerEvent) => {
      const normalized = e.clientX / Math.max(width, 1) - 0.5;
      pointerOffset = normalized * 0.9;
    };

    window.addEventListener("resize", resize);
    if (!prefersReducedMotion) {
      window.addEventListener("pointermove", handlePointerMove, { passive: true });
    }

    const drawFourPointStar = (x: number, y: number, radius: number, color: string, alpha: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2;
        ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
        ctx.lineTo(
          Math.cos(angle + Math.PI / 4) * (radius * 0.28),
          Math.sin(angle + Math.PI / 4) * (radius * 0.28)
        );
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    let rafId = 0;
    let time = 0;

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);
      time += 1;

      // Étoiles scintillantes
      for (const s of stars) {
        const twinkle = prefersReducedMotion
          ? 0.55
          : 0.25 + 0.75 * ((Math.sin(s.phase + time * s.speed) + 1) / 2);
        if (s.r > 1.4) {
          drawFourPointStar(s.x, s.y, s.r * 2.4, s.color, twinkle * 0.75);
        } else {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fillStyle = s.color;
          ctx.globalAlpha = twinkle * 0.7;
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }

      // Flocons de neige en profondeur
      for (const flake of snowflakes) {
        if (!prefersReducedMotion) {
          flake.phase += 0.014;
          flake.y += flake.speedY;
          flake.x +=
            flake.speedX +
            Math.sin(flake.phase) * (0.28 + flake.layer * 0.14) +
            pointerOffset * (flake.layer + 1) * 0.22;

          if (flake.y > height + 10) {
            flake.y = -10;
            flake.x = Math.random() * width;
          }
          if (flake.x > width + 10) flake.x = -10;
          if (flake.x < -10) flake.x = width + 10;
        }

        const grad = ctx.createRadialGradient(
          flake.x,
          flake.y,
          0,
          flake.x,
          flake.y,
          flake.r * (flake.layer === 2 ? 2.4 : 1.5)
        );
        grad.addColorStop(0, `rgba(255, 252, 245, ${flake.opacity})`);
        grad.addColorStop(1, "rgba(255, 252, 245, 0)");

        ctx.beginPath();
        ctx.fillStyle = grad;
        ctx.arc(flake.x, flake.y, flake.r * (flake.layer === 2 ? 2.4 : 1.5), 0, Math.PI * 2);
        ctx.fill();
      }

      // Poussière d'étoiles et bursts dorés
      if (!prefersReducedMotion) {
        if (sparkles.length < (isMobile ? 16 : 30) && Math.random() < 0.08) {
          spawnAmbientSparkle();
        }

        for (let i = sparkles.length - 1; i >= 0; i--) {
          const sp = sparkles[i];
          sp.life += 1;
          sp.x += sp.vx;
          sp.y += sp.vy;
          if (sp.isBurst) {
            sp.vx *= 0.965;
            sp.vy = sp.vy * 0.965 + 0.045;
          }

          const progress = sp.life / sp.maxLife;
          if (progress >= 1) {
            sparkles.splice(i, 1);
            continue;
          }

          const alpha = sp.isBurst
            ? Math.max(0, 1 - progress * progress)
            : Math.sin(progress * Math.PI) * 0.8;

          drawFourPointStar(sp.x, sp.y, sp.size * (sp.isBurst ? 1.9 : 1.5), sp.color, alpha);
        }

        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      burstRef.current = null;
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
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

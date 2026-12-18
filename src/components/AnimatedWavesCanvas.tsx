import React, { useEffect, useRef } from 'react';

interface AnimatedWavesCanvasProps {
  variant?: 'dark' | 'light';
  className?: string;
  intensity?: number;
}

interface WaveRibbon {
  amplitude: number;
  frequency: number;
  speed: number;
  yRatio: number;
  phase: number;
  lineWidth: number;
  stroke: string;
  fill: string;
}

export function AnimatedWavesCanvas({
  variant = 'dark',
  className = '',
  intensity = 1,
}: AnimatedWavesCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = motionQuery.matches;

    const darkWaves: WaveRibbon[] = [
      {
        amplitude: 42 * intensity,
        frequency: 0.0019,
        speed: 0.011,
        yRatio: 0.22,
        phase: 0.2,
        lineWidth: 1.5,
        stroke: 'rgba(200, 169, 106, 0.38)',
        fill: 'rgba(200, 169, 106, 0.045)',
      },
      {
        amplitude: 56 * intensity,
        frequency: 0.0014,
        speed: -0.0085,
        yRatio: 0.44,
        phase: 1.7,
        lineWidth: 1.2,
        stroke: 'rgba(244, 239, 230, 0.16)',
        fill: 'rgba(244, 239, 230, 0.025)',
      },
      {
        amplitude: 38 * intensity,
        frequency: 0.0023,
        speed: 0.013,
        yRatio: 0.64,
        phase: 3.1,
        lineWidth: 1.7,
        stroke: 'rgba(200, 169, 106, 0.32)',
        fill: 'rgba(139, 74, 43, 0.04)',
      },
      {
        amplitude: 30 * intensity,
        frequency: 0.0029,
        speed: -0.0105,
        yRatio: 0.82,
        phase: 4.7,
        lineWidth: 1.15,
        stroke: 'rgba(200, 169, 106, 0.24)',
        fill: 'rgba(200, 169, 106, 0.035)',
      },
    ];

    const lightWaves: WaveRibbon[] = [
      {
        amplitude: 36 * intensity,
        frequency: 0.0018,
        speed: 0.009,
        yRatio: 0.28,
        phase: 0.6,
        lineWidth: 1.35,
        stroke: 'rgba(200, 169, 106, 0.34)',
        fill: 'rgba(200, 169, 106, 0.07)',
      },
      {
        amplitude: 48 * intensity,
        frequency: 0.0014,
        speed: -0.007,
        yRatio: 0.56,
        phase: 2.3,
        lineWidth: 1.15,
        stroke: 'rgba(139, 74, 43, 0.16)',
        fill: 'rgba(237, 230, 218, 0.26)',
      },
      {
        amplitude: 28 * intensity,
        frequency: 0.0024,
        speed: 0.011,
        yRatio: 0.8,
        phase: 4.1,
        lineWidth: 1.2,
        stroke: 'rgba(200, 169, 106, 0.26)',
        fill: 'rgba(200, 169, 106, 0.05)',
      },
    ];

    const waves = variant === 'dark' ? darkWaves : lightWaves;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let tick = 0;
    let rafId = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      const nextWidth = parent ? parent.clientWidth : window.innerWidth;
      const nextHeight = parent ? parent.clientHeight : window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, nextWidth);
      height = Math.max(1, nextHeight);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (timeStep: number) => {
      ctx.clearRect(0, 0, width, height);

      if (variant === 'dark') {
        const driftX = width * (0.62 + Math.sin(timeStep * 0.0035) * 0.12);
        const driftY = height * (0.28 + Math.cos(timeStep * 0.0028) * 0.08);
        const halo = ctx.createRadialGradient(
          driftX,
          driftY,
          10,
          driftX,
          driftY,
          Math.max(width, height) * 0.55
        );
        halo.addColorStop(0, 'rgba(200, 169, 106, 0.11)');
        halo.addColorStop(0.5, 'rgba(139, 74, 43, 0.04)');
        halo.addColorStop(1, 'rgba(25, 23, 21, 0)');
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, width, height);
      }

      for (let w = 0; w < waves.length; w += 1) {
        const wave = waves[w];
        const baseY = height * wave.yRatio;
        const stepX = width > 900 ? 12 : 8;

        ctx.beginPath();
        ctx.moveTo(0, height);

        for (let x = 0; x <= width + stepX; x += stepX) {
          const primary = Math.sin(x * wave.frequency + timeStep * wave.speed + wave.phase);
          const harmonic =
            Math.cos(x * (wave.frequency * 0.65) - timeStep * (wave.speed * 0.8) + wave.phase) *
            0.46;
          const y = baseY + (primary + harmonic) * wave.amplitude;
          ctx.lineTo(x, y);
        }

        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fillStyle = wave.fill;
        ctx.fill();

        ctx.beginPath();
        for (let x = 0; x <= width + stepX; x += stepX) {
          const primary = Math.sin(x * wave.frequency + timeStep * wave.speed + wave.phase);
          const harmonic =
            Math.cos(x * (wave.frequency * 0.65) - timeStep * (wave.speed * 0.8) + wave.phase) *
            0.46;
          const y = baseY + (primary + harmonic) * wave.amplitude;
          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.strokeStyle = wave.stroke;
        ctx.lineWidth = wave.lineWidth;
        ctx.stroke();
      }
    };

    const loop = () => {
      tick += 1;
      drawFrame(tick);
      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    resize();
    drawFrame(0);

    if (!prefersReducedMotion) {
      rafId = window.requestAnimationFrame(loop);
    }

    const onResize = () => {
      resize();
      drawFrame(tick);
    };

    const onMotionChange = (event: MediaQueryListEvent) => {
      prefersReducedMotion = event.matches;
      window.cancelAnimationFrame(rafId);
      if (prefersReducedMotion) {
        drawFrame(0);
      } else {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    window.addEventListener('resize', onResize, { passive: true });
    motionQuery.addEventListener('change', onMotionChange);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
      resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(canvas.parentElement);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      motionQuery.removeEventListener('change', onMotionChange);
      resizeObserver?.disconnect();
    };
  }, [variant, intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none block h-full w-full ${className}`}
    />
  );
}

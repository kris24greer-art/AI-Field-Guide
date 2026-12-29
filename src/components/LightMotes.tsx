import React, { useEffect, useRef } from 'react';

const COLORS = {
  copper: ['255, 190, 130'],
  alpine: ['150, 222, 255'],
  both: ['255, 190, 130', '150, 222, 255'],
} as const;

interface Mote {
  x: number;
  y: number;
  radius: number;
  speed: number;
  phase: number;
  color: string;
}

/**
 * Slow sparks of light drifting off the water, so a scene stays alive while someone reads a card.
 * Drawn at 30fps on a small canvas; the parent mounts it only near the screen and never under
 * reduced motion.
 */
export const LightMotes: React.FC<{ accent: keyof typeof COLORS }> = ({ accent }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const colors = COLORS[accent];
    let motes: Mote[] = [];
    const resize = () => {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      const count = canvas.width < 768 ? 14 : 28;
      motes = Array.from({ length: count }, (_, i) => ({
        // Gather around the light trail in the middle of the picture
        x: 0.5 + (Math.random() + Math.random() - 1) * 0.42,
        y: Math.random(),
        radius: 0.8 + Math.random() * 1.6,
        speed: 0.012 + Math.random() * 0.022,
        phase: Math.random() * Math.PI * 2,
        color: colors[i % colors.length],
      }));
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    // Leave the graphics chip to the river while the page is moving
    let lastScroll = 0;
    const onScroll = () => {
      lastScroll = performance.now();
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      const elapsed = now - last;
      if (elapsed < 32 || now - lastScroll < 220) return;
      last = now;
      const dt = Math.min(0.1, elapsed / 1000);
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';
      for (const mote of motes) {
        mote.y -= mote.speed * dt;
        if (mote.y < 0) mote.y += 1;
        const x = (mote.x + Math.sin(now / 4200 + mote.phase) * 0.012) * width;
        // Rise from the bottom edge to just above the horizon
        const y = (0.36 + mote.y * 0.64) * height;
        const lifeFade = Math.sin(mote.y * Math.PI);
        const twinkle = 0.65 + 0.35 * Math.sin(now / 900 + mote.phase);
        const alpha = lifeFade * twinkle;
        const glow = mote.radius * 5;
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, glow);
        gradient.addColorStop(0, `rgba(${mote.color}, ${alpha * 0.9})`);
        gradient.addColorStop(0.22, `rgba(${mote.color}, ${alpha * 0.32})`);
        gradient.addColorStop(1, `rgba(${mote.color}, 0)`);
        ctx.fillStyle = gradient;
        ctx.fillRect(x - glow, y - glow, glow * 2, glow * 2);
      }
    };
    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [accent]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[3] h-full w-full"
    />
  );
};

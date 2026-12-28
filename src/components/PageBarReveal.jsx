import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

const easeIO = (x) => 0.5 - 0.5 * Math.cos(Math.PI * x);
const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

export default function PageBarReveal() {
  const { pathname } = useLocation();
  const canvasRef = useRef(null);
  const [active, setActive] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setActive(false);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    setActive(true);
    const ctx = canvas.getContext('2d');
    const small = window.innerWidth <= 820;
    const GC = small ? 5 : 10;
    const BAR = 280;
    const STAG = small ? 90 : 52;
    const DUR = (GC - 1) * STAG + BAR;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const drawCells = (ms) => {
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      // Continuous BER Navy -> Ocean Teal gradient so all 10 bars feel seamless & cohesive
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#141B38');
      grad.addColorStop(0.5, '#1B2452');
      grad.addColorStop(1, '#1A7FA4');

      for (let c = 0; c < GC; c++) {
        const p = easeIO(clamp((ms - c * STAG) / BAR));
        if (p < 1) {
          const x0 = Math.round((c * W) / GC);
          const x1 = Math.round(((c + 1) * W) / GC);
          const bw = x1 - x0;
          const y0 = Math.round(p * H);

          // Main seamless brand gradient bar
          ctx.fillStyle = grad;
          ctx.fillRect(x0, y0, bw, H - y0);

          // Subtle 1px hairline seam so each of the 10 bars reads crisply without looking uneven
          if (c < GC - 1) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
            ctx.fillRect(x1 - 1, y0, 1, H - y0);
          }

          // Crisp 2px accent leading edge while bar slides away
          if (p > 0) {
            ctx.fillStyle = 'rgba(56, 189, 248, 0.65)';
            ctx.fillRect(x0, y0, bw, 2);
          }
        }
      }
    };

    // Cover screen immediately on route change / initial load
    drawCells(0);

    let rafId = 0;
    const startTimer = setTimeout(() => {
      const t0 = performance.now();
      const tick = (now) => {
        const ms = now - t0;
        drawCells(ms);
        if (ms < DUR) {
          rafId = requestAnimationFrame(tick);
        } else {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          setActive(false);
        }
      };
      rafId = requestAnimationFrame(tick);
    }, 100);

    return () => {
      clearTimeout(startTimer);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [pathname]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        display: active ? 'block' : 'none',
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 990,
        pointerEvents: 'none',
      }}
    />
  );
}

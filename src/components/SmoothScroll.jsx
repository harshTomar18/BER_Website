import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * SmoothScroll - High performance momentum scrolling
 * Optimized for 60-120fps with zero initial thread-blocking
 */
export default function SmoothScroll() {
  const { pathname } = useLocation();

  useEffect(() => {
    // Disable on admin routes or mobile/touch screens (use native smooth scrolling)
    if (pathname.startsWith('/admin')) {
      return;
    }

    const isMobile =
      typeof window !== 'undefined' &&
      (window.innerWidth < 992 || window.matchMedia('(pointer: coarse)').matches);

    if (isMobile) {
      return;
    }

    let lenis = null;
    let tickerCallback = null;
    let initialized = false;
    let idleId = null;
    let fallbackTimer = null;

    const initLenis = () => {
      if (initialized) return;
      initialized = true;
      window.removeEventListener('wheel', initLenis);
      window.removeEventListener('scroll', initLenis);

      lenis = new Lenis({
        duration: 1.1,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 0.95,
      });

      lenis.on('scroll', ScrollTrigger.update);

      tickerCallback = (time) => {
        if (lenis) lenis.raf(time * 1000);
      };

      gsap.ticker.add(tickerCallback);
      gsap.ticker.lagSmoothing(500, 33);

      lenis.scrollTo(0, { immediate: true });
    };

    window.addEventListener('wheel', initLenis, { passive: true, once: true });
    window.addEventListener('scroll', initLenis, { passive: true, once: true });

    // Defer initialization past initial paint & TBT window unless user scrolls sooner
    fallbackTimer = setTimeout(() => {
      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(initLenis, { timeout: 1000 });
      } else {
        initLenis();
      }
    }, 1200);

    return () => {
      window.removeEventListener('wheel', initLenis);
      window.removeEventListener('scroll', initLenis);
      clearTimeout(fallbackTimer);
      if (idleId && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (lenis) {
        lenis.destroy();
      }
      if (tickerCallback) {
        gsap.ticker.remove(tickerCallback);
      }
    };
  }, [pathname]);

  return null;
}

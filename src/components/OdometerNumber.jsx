import React, { useEffect, useRef, useState } from 'react';
import './OdometerNumber.css';

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/**
 * OdometerNumber - Smooth vertical rolling-digit odometer effect for metrics.
 * Animates each numeric digit (0-9) on viewport entry while preserving symbols (+, %, ., x, /).
 */
export default function OdometerNumber({ value, immediate = false, className = '' }) {
  const ref = useRef(null);
  const [active, setActive] = useState(false);

  const str = value === null || value === undefined ? '' : String(value);

  useEffect(() => {
    if (immediate) {
      const t = window.setTimeout(() => setActive(true), 120);
      return () => window.clearTimeout(t);
    }

    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setActive(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setActive(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [immediate, str]);

  let digitIdx = 0;

  return (
    <span ref={ref} className={`odo-wrap ${className}`.trim()} aria-label={str}>
      {Array.from(str).map((ch, idx) => {
        const isDigit = ch >= '0' && ch <= '9';
        if (!isDigit) {
          return (
            <span key={`c-${idx}`} className="odo-char" aria-hidden="true">
              {ch}
            </span>
          );
        }

        const target = Number(ch);
        const delayMs = digitIdx * 65;
        digitIdx += 1;

        return (
          <span key={`d-${idx}`} className="odo-reel" aria-hidden="true">
            <span
              className="odo-track"
              style={{
                transform: active ? `translate3d(0, -${target * 10}%, 0)` : 'translate3d(0, 0, 0)',
                transitionDelay: `${delayMs}ms`,
              }}
            >
              {DIGITS.map((d) => (
                <span key={d} className="odo-digit">
                  {d}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}

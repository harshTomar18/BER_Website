import React, { useRef, useEffect, useState } from 'react';
import './Ber3DArtwork.css';

/**
 * Ber3DArtwork - Realistic 3D Neo-Glass Tech Orbit Centerpiece
 * Matches the reference design with interactive mouse-based parallax tilt,
 * floating glass elements, ambient caustic blue glow, and subtle depth layers.
 * Technically optimized with IntersectionObserver viewport pausing and zero-layout-thrashing rect caching.
 */
export default function Ber3DArtwork() {
  const containerRef = useRef(null);
  const cardRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);

  // Smooth mouse-driven 3D parallax tilt with inertia
  useEffect(() => {
    const container = containerRef.current;
    const card = cardRef.current;
    if (!container || !card) return;

    let targetRotateX = 0;
    let targetRotateY = 0;
    let currentRotateX = 0;
    let currentRotateY = 0;
    let rafId = null;
    let isIntersecting = false;
    let cachedRect = null;

    const updateRect = () => {
      if (container) {
        cachedRect = container.getBoundingClientRect();
      }
    };

    const animate = () => {
      const diffX = targetRotateX - currentRotateX;
      const diffY = targetRotateY - currentRotateY;

      // When settled at resting position (0, 0), pause RAF to save CPU
      if (
        Math.abs(diffX) < 0.02 &&
        Math.abs(diffY) < 0.02 &&
        targetRotateX === 0 &&
        targetRotateY === 0
      ) {
        currentRotateX = 0;
        currentRotateY = 0;
        card.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg)';
        rafId = null;
        return;
      }

      // Smooth lerp (linear interpolation)
      currentRotateX += diffX * 0.08;
      currentRotateY += diffY * 0.08;

      card.style.transform = `perspective(1200px) rotateX(${currentRotateX.toFixed(2)}deg) rotateY(${currentRotateY.toFixed(2)}deg)`;
      rafId = requestAnimationFrame(animate);
    };

    const startLoop = () => {
      if (!rafId && isIntersecting) {
        rafId = requestAnimationFrame(animate);
      }
    };

    const handleMouseMove = (e) => {
      if (!isIntersecting) return;
      if (!cachedRect) updateRect();
      if (!cachedRect || cachedRect.width === 0 || cachedRect.height === 0) return;

      const x = (e.clientX - cachedRect.left) / cachedRect.width - 0.5;
      const y = (e.clientY - cachedRect.top) / cachedRect.height - 0.5;

      // Subtle, elegant tilt angles (max ~8-10 degrees)
      targetRotateX = -y * 10;
      targetRotateY = x * 12;

      startLoop();
    };

    const handleMouseEnter = () => {
      updateRect();
      setIsHovered(true);
      startLoop();
    };

    const handleMouseLeave = () => {
      setIsHovered(false);
      targetRotateX = 0;
      targetRotateY = 0;
      startLoop();
    };

    // IntersectionObserver: pauses the RAF animation loop completely when offscreen
    const observer = new IntersectionObserver(
      ([entry]) => {
        isIntersecting = entry.isIntersecting;
        if (isIntersecting) {
          updateRect();
          startLoop();
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    container.addEventListener('mousemove', handleMouseMove, { passive: true });
    container.addEventListener('mouseenter', handleMouseEnter, { passive: true });
    container.addEventListener('mouseleave', handleMouseLeave, { passive: true });
    window.addEventListener('resize', updateRect, { passive: true });
    window.addEventListener('scroll', updateRect, { passive: true });

    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
      container.removeEventListener('mousemove', handleMouseMove);
      container.removeEventListener('mouseenter', handleMouseEnter);
      container.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('resize', updateRect);
      window.removeEventListener('scroll', updateRect);
    };
  }, []);

  return (
    <div ref={containerRef} className="neo-artwork-wrap">
      {/* Radiant ambient background aura */}
      <div className="neo-artwork-glow"></div>
      <div className="neo-artwork-glow-ambient"></div>

      {/* 3D Parallax Container */}
      <div ref={cardRef} className="neo-artwork-stage">
        {/* Floating Glass Cube Accents */}
        <div className="neo-cube neo-cube--1" title="Cloud Node"></div>
        <div className="neo-cube neo-cube--2" title="Data Block"></div>
        <div className="neo-cube neo-cube--3" title="Security Token"></div>
        <div className="neo-cube neo-cube--4" title="AI Core"></div>


        {/* Main 3D Artwork Render (Transparent Neo-Glass Orbit) */}
        <div className="neo-artwork-render-box">
          <img
            src="/images/BER Services Neo-Glass Tech Orbit.webp"
            alt="BER Services Neo-Glass Tech Orbit 3D Centerpiece"
            className="neo-artwork-img"
            width="547"
            height="500"
            loading="lazy"
            decoding="async"
            onError={(e) => {
              e.currentTarget.src = '/images/BER Services Neo-Glass Tech Orbit.jpeg';
            }}
          />
        </div>


      </div>
    </div>
  );
}

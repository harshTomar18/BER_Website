import React, { useState, useEffect } from 'react';
import { ChevronUp } from 'lucide-react';
import { company } from '../config/siteConfig';
import { WhatsAppIcon } from './SocialIcons';
import './FloatingButtons.css';

/**
 * Global Floating Action Widgets (Bottom-Right Stack):
 * - Top: Direct WhatsApp Contact with pulsing ripple
 * - Bottom: Smooth Scroll-To-Top with scroll threshold
 */
export default function FloatingButtons() {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <aside className="fb-stack" aria-label="Quick Contact and Scroll Actions">
      {/* 1. Top: Floating WhatsApp Contact */}
      <a
        className="fb fb--whatsapp"
        href={company.whatsapp}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with BER Services on WhatsApp"
        title="Chat with us on WhatsApp"
      >
        <span className="fb__ripple" />
        <WhatsAppIcon size={28} className="fb__icon" color="#ffffff" />
        <span className="fb__tooltip fb__tooltip--left">Chat on WhatsApp</span>
      </a>

      {/* 2. Bottom: Floating Scroll-To-Top Button */}
      <div className={`fb-scroll-slot ${showScrollTop ? 'is-visible' : ''}`}>
        <button
          type="button"
          className="fb fb--scrolltop"
          onClick={scrollToTop}
          aria-label="Scroll to top"
          title="Scroll to top"
        >
          <ChevronUp size={24} className="fb__scroll-icon" strokeWidth={2.5} />
          <span className="fb__tooltip fb__tooltip--left">Back to Top</span>
        </button>
      </div>
    </aside>
  );
}

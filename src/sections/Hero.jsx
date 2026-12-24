import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Play, Pause, Volume2, VolumeX, ArrowRight } from 'lucide-react';
import { useConsult } from '../context/ConsultContext';
import { heroApi } from '../api';
import OdometerNumber from '../components/OdometerNumber';
import './Hero.css';

const defaultHeroConfig = {
  badge: 'Enterprise Technology Flagship',
  title: 'Custom Website Development &',
  titleSub: 'Digital Solutions That',
  dynamicWords: [
    { text: 'Deliver Results', color: '#1A7FA4' },
    { text: 'Accelerate Growth', color: '#1A7FA4' },
    { text: 'Perform at Scale', color: '#1A7FA4' },
    { text: 'Power Enterprise', color: '#1A7FA4' },
  ],
  description:
    'Professional web development services with custom, responsive, and SEO-ready websites built for business growth.',
  primaryCta: {
    text: 'Get a Free Consultation',
    url: '',
    action: 'modal',
  },
  secondaryCta: {
    text: 'Explore Services',
    url: '/services-we-provide',
  },
  features: ['End-to-End Solutions', 'Advanced Technology', 'Tailored Strategies'],
  heroImage: '',
  heroImageAlt: 'BER Services Enterprise Architecture Platform',
  heroVideo: '/images/This is what we will be.mp4',
  heroVideoPoster: '/images/hero-poster.webp',
  heroMediaType: 'video',
  heroVideoAutoplay: true,
  heroVideoLoop: true,
  heroVideoMuted: true,
  windowBadge: 'thebermedia.com/enterprise',
  windowLiveStatus: 'Active System',
  stats: [
    { icon: '⚡', value: '99.98%', label: 'Uptime & Scalability', color: 'terracotta' },
    { icon: '🚀', value: '500+', label: 'Projects Delivered', color: 'terracotta' },
  ],
  isActive: true,
};

const easeIO = (x) => 0.5 - 0.5 * Math.cos(Math.PI * x);
const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

function SplitChars({ text, className = '', lineIndex = 0, revealed = false }) {
  const tokens = (text || '').split(/(\s+)/);
  let charCounter = 0;

  return (
    <span className={`ch-line ${className}`}>
      {tokens.map((token, tIdx) => {
        if (/^\s+$/.test(token)) {
          charCounter += token.length;
          return (
            <span key={`sp-${lineIndex}-${tIdx}`} className="ch-space">
              {token}
            </span>
          );
        }

        const chars = Array.from(token);
        return (
          <span
            key={`w-${lineIndex}-${tIdx}`}
            style={{ display: 'inline-block', whiteSpace: 'nowrap' }}
          >
            {chars.map((ch) => {
              const idx = charCounter++;
              return (
                <span
                  key={`${lineIndex}-${idx}`}
                  className={`ch ${revealed ? 'in' : ''}`}
                  style={{ transitionDelay: revealed ? `${lineIndex * 30 + idx * 8}ms` : '0ms' }}
                >
                  {ch}
                </span>
              );
            })}
          </span>
        );
      })}
    </span>
  );
}

const HERO_CACHE_KEY = 'ber_db_hero_v1';

const readCachedHero = () => {
  try {
    const raw = localStorage.getItem(HERO_CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export default function Hero() {
  const { openModal } = useConsult();

  const [hero, setHero] = useState(() => readCachedHero());
  const [wordIdx, setWordIdx] = useState(0);
  const [introDone, setIntroDone] = useState(false);

  const videoRef = useRef(null);

  const isMobile = typeof window !== 'undefined' ? window.innerWidth <= 820 : false;
  const [isPlaying, setIsPlaying] = useState(!isMobile);
  const [isMuted, setIsMuted] = useState(true);
  const [videoSrcReady, setVideoSrcReady] = useState(false);

  // Fetch dynamic Hero configuration from Backend (render cached DB data immediately, no fallback flash)
  useEffect(() => {
    let isMounted = true;
    heroApi
      .getPublicHero()
      .then((res) => {
        if (isMounted && res?.success && res?.data?.hero) {
          const merged = {
            ...defaultHeroConfig,
            ...res.data.hero,
            primaryCta: { ...defaultHeroConfig.primaryCta, ...(res.data.hero.primaryCta || {}) },
            secondaryCta: {
              ...defaultHeroConfig.secondaryCta,
              ...(res.data.hero.secondaryCta || {}),
            },
          };
          setHero(merged);
          try {
            localStorage.setItem(HERO_CACHE_KEY, JSON.stringify(merged));
          } catch {}
        } else if (isMounted) {
          setHero((prev) => prev || defaultHeroConfig);
        }
      })
      .catch(() => {
        if (isMounted) {
          setHero((prev) => prev || defaultHeroConfig);
        }
      });
    return () => {
      isMounted = false;
    };
  }, []);

  // Rotate dynamic words
  useEffect(() => {
    const words = hero?.dynamicWords?.length ? hero.dynamicWords : defaultHeroConfig.dynamicWords;
    if (words.length <= 1) return;
    const id = setInterval(() => {
      setWordIdx((prev) => (prev + 1) % words.length);
    }, 3200);
    return () => clearInterval(id);
  }, [hero?.dynamicWords]);

  // Defer video mount slightly to keep first paint crisp
  useEffect(() => {
    const timer = setTimeout(() => setVideoSrcReady(true), isMobile ? 600 : 120);
    return () => clearTimeout(timer);
  }, [isMobile]);

  // Sync hero copy blur-in with global PageBarReveal timing
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setIntroDone(true);
      return;
    }
    const small = window.innerWidth <= 820;
    const GC = small ? 5 : 10;
    const BAR = 280;
    const STAG = small ? 90 : 52;
    const DUR = (GC - 1) * STAG + BAR;
    const copyTimer = setTimeout(() => setIntroDone(true), 120 + DUR - 250);
    return () => clearTimeout(copyTimer);
  }, []);

  const togglePlay = useCallback(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setIsPlaying(true);
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  }, []);

  const toggleMute = useCallback(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setIsMuted(vid.muted);
  }, []);

  if (!hero) {
    return <section className="ch-hero" aria-label="Hero" />;
  }

  const words = hero.dynamicWords?.length ? hero.dynamicWords : defaultHeroConfig.dynamicWords;
  const activeWord = words[wordIdx % words.length] || { text: 'Deliver Results', color: '#1A7FA4' };

  return (
    <section className="ch-hero" aria-label="Hero">
      <div className="ch-hero-scrim" aria-hidden="true" />

      <div className="container ch-hero-grid">
        {/* Left: Cliff House Editorial Typography + BER Dynamic Copy */}
        <div className="ch-hero-copy">
          {hero.badge && (
            <span className={`ch-eyebrow ch-fadeup ${introDone ? 'in' : ''}`}>
              <span className="ch-eyebrow-dot" />
              {hero.badge}
            </span>
          )}

          <p className={`ch-lead ch-fadeup ${introDone ? 'in' : ''}`}>
            {hero.description}
          </p>

          <h1 className="ch-h1">
            <SplitChars
              text={hero.title}
              className="ch-l1"
              lineIndex={0}
              revealed={introDone}
            />
            <SplitChars
              text={hero.titleSub}
              className="ch-l2"
              lineIndex={1}
              revealed={introDone}
            />
            <span
              className={`ch-l3 ch-fadeup ${introDone ? 'in' : ''}`}
              style={{ color: '#1A7FA4' }}
            >
              {activeWord.text}
            </span>
          </h1>

          <div
            className={`ch-cta-row ch-fadeup ${introDone ? 'in' : ''}`}
            style={{ transitionDelay: introDone ? '240ms' : '0ms' }}
          >
            {hero.primaryCta?.action === 'link' && hero.primaryCta?.url ? (
              <Link to={hero.primaryCta.url} className="ch-btn-primary">
                <span>{hero.primaryCta.text || 'Get a Free Consultation'}</span>
                <ArrowRight size={15} />
              </Link>
            ) : (
              <button type="button" onClick={openModal} className="ch-btn-primary">
                <span>{hero.primaryCta?.text || 'Get a Free Consultation'}</span>
                <ArrowRight size={15} />
              </button>
            )}

            {hero.secondaryCta?.text && (
              <Link
                to={hero.secondaryCta.url || '/services-we-provide'}
                className="ch-btn-link"
              >
                {hero.secondaryCta.text}
              </Link>
            )}
          </div>

          {Array.isArray(hero.features) && hero.features.length > 0 && (
            <div
              className={`ch-features ch-fadeup ${introDone ? 'in' : ''}`}
              style={{ transitionDelay: introDone ? '340ms' : '0ms' }}
            >
              {hero.features.map((feat, idx) => (
                <span key={idx} className="ch-feature-item">
                  <span className="ch-feature-dash" />
                  {feat}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Right: Dark Architectural Frame with BER Dynamic Media & Stats */}
        <div
          className={`ch-hero-visual ch-fadeup ${introDone ? 'in' : ''}`}
          style={{ transitionDelay: introDone ? '180ms' : '0ms' }}
        >
          <div className="ch-frame">
            <div className="ch-frame-bar">
              <div className="ch-frame-dots">
                <span />
                <span />
                <span />
              </div>
              <span className="ch-frame-url">
                {hero.windowBadge || 'thebermedia.com/enterprise'}
              </span>
              <span className="ch-frame-status">
                <span className="ch-status-dot" />
                {hero.windowLiveStatus || 'Active System'}
              </span>
            </div>

            <div className="ch-media-box">
              {hero.heroMediaType === 'image' && hero.heroImage ? (
                <img
                  src={hero.heroImage}
                  alt={hero.heroImageAlt || 'BER Services'}
                  className="ch-media-el"
                />
              ) : (
                <>
                  {videoSrcReady && hero.heroVideo ? (
                    <video
                      ref={videoRef}
                      className="ch-media-el"
                      src={hero.heroVideo}
                      poster={hero.heroVideoPoster || '/images/hero-poster.webp'}
                      autoPlay={hero.heroVideoAutoplay !== false && !isMobile}
                      loop={hero.heroVideoLoop !== false}
                      muted={isMuted}
                      playsInline
                    />
                  ) : (
                    <img
                      src={hero.heroVideoPoster || '/images/hero-poster.webp'}
                      alt={hero.heroImageAlt || 'BER Services'}
                      className="ch-media-el"
                    />
                  )}

                  {hero.heroVideo && (
                    <div className="ch-media-controls">
                      <button
                        type="button"
                        onClick={togglePlay}
                        className="ch-ctrl-btn"
                        aria-label={isPlaying ? 'Pause video' : 'Play video'}
                      >
                        {isPlaying ? <Pause size={14} /> : <Play size={14} />}
                      </button>
                      <button
                        type="button"
                        onClick={toggleMute}
                        className="ch-ctrl-btn"
                        aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                      >
                        {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>

            {Array.isArray(hero.stats) && hero.stats.length > 0 && (
              <div className="ch-frame-stats">
                {hero.stats.slice(0, 2).map((st, idx) => (
                  <div key={idx} className="ch-frame-stat">
                    <span className="ch-stat-val"><OdometerNumber value={st.value} immediate /></span>
                    <span className="ch-stat-lbl">{st.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Transition rule into dark sections */}
      <div className="ch-hero-bottom-rule" aria-hidden="true" />
    </section>
  );
}

import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Play, Pause, Volume2, VolumeX } from 'lucide-react';
import Hero3DCanvas from '../components/Hero3DCanvas';
import { useConsult } from '../context/ConsultContext';
import { heroApi } from '../api';
import './Hero.css';

const defaultHeroConfig = {
  badge: 'Enterprise Technology Flagship',
  title: 'Custom Website Development &',
  titleSub: 'Digital Solutions That',
  dynamicWords: [
    { text: 'Deliver Results', color: '#1385ac' },
    { text: 'Accelerate Growth', color: '#16a1ce' },
    { text: 'Perform at Scale', color: '#00d2ff' },
    { text: 'Power Enterprise', color: '#1497c2' },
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
    { icon: '⚡', value: '99.98%', label: 'Uptime & Scalability', color: 'cyan' },
    { icon: '🚀', value: '500+', label: 'Projects Delivered', color: 'orange' },
  ],
  isActive: true,
};

export default function Hero() {
  const { openModal } = useConsult();
  const [hero, setHero] = useState(defaultHeroConfig);
  const [loading, setLoading] = useState(false);
  const [wordIdx, setWordIdx] = useState(0);
  const cardRef = useRef(null);
  const videoRef = useRef(null);
  const isMobile = typeof window !== 'undefined' ? window.innerWidth < 768 : false;
  const [isPlaying, setIsPlaying] = useState(!isMobile);
  const [isMuted, setIsMuted] = useState(true);
  const [videoSrcReady, setVideoSrcReady] = useState(false);

  // Defer heavy MP4 video stream until after LCP poster paint so initial load stays sub-second
  useEffect(() => {
    let cancelled = false;
    let timerId = null;
    let idleId = null;

    const enableVideo = () => {
      if (!cancelled) setVideoSrcReady(true);
    };

    if (isMobile) {
      // On mobile, load video stream on first user interaction or after 3.5s idle
      const onInteract = () => {
        enableVideo();
        window.removeEventListener('touchstart', onInteract);
        window.removeEventListener('scroll', onInteract);
      };
      window.addEventListener('touchstart', onInteract, { passive: true, once: true });
      window.addEventListener('scroll', onInteract, { passive: true, once: true });
      timerId = setTimeout(enableVideo, 3500);
      return () => {
        cancelled = true;
        clearTimeout(timerId);
        window.removeEventListener('touchstart', onInteract);
        window.removeEventListener('scroll', onInteract);
      };
    }

    // On desktop, defer slightly past FCP/LCP paint
    timerId = setTimeout(() => {
      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(enableVideo, { timeout: 1000 });
      } else {
        enableVideo();
      }
    }, 1200);

    return () => {
      cancelled = true;
      clearTimeout(timerId);
      if (idleId && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
    };
  }, [isMobile]);

  const togglePlayPause = (e) => {
    e.stopPropagation();
    if (!videoSrcReady) {
      setVideoSrcReady(true);
      setIsPlaying(true);
      setTimeout(() => {
        if (videoRef.current) videoRef.current.play().catch(() => {});
      }, 60);
      return;
    }
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play().catch(() => {});
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = (e) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setIsMuted(videoRef.current.muted);
  };

  // 1. Fetch Dynamic Hero Section Configuration from Database
  useEffect(() => {
    let isMounted = true;
    const fetchHeroData = async () => {
      try {
        const res = await heroApi.getPublicHero();
        if (isMounted && res?.success && res?.data?.hero) {
          setHero(res.data.hero);
        } else if (isMounted) {
          setHero(null);
        }
      } catch (err) {
        console.error('Failed to load hero section from API:', err);
        if (isMounted) setHero(null);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchHeroData();
    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Smooth Rotating Highlight Words
  useEffect(() => {
    if (!hero?.dynamicWords || hero.dynamicWords.length === 0) return;
    const timer = setInterval(() => {
      setWordIdx((prev) => (prev + 1) % hero.dynamicWords.length);
    }, 2800);
    return () => clearInterval(timer);
  }, [hero?.dynamicWords]);

  // 3. Subtle 3D Card Tilt on Mouse Move (RAF Throttled with Cached Rect)
  const cardRectRef = useRef(null);
  const cardRafRef = useRef(null);

  const handleCardMouseEnter = () => {
    if (cardRef.current) {
      cardRectRef.current = cardRef.current.getBoundingClientRect();
    }
  };

  const handleCardMouseMove = (e) => {
    const card = cardRef.current;
    if (!card) return;
    if (!cardRectRef.current) {
      cardRectRef.current = card.getBoundingClientRect();
    }
    const rect = cardRectRef.current;
    if (!rect.width || !rect.height) return;

    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    const rotateX = -(y / rect.height) * 12;
    const rotateY = (x / rect.width) * 12;

    if (!cardRafRef.current) {
      cardRafRef.current = requestAnimationFrame(() => {
        if (card) {
          card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
        }
        cardRafRef.current = null;
      });
    }
  };

  const handleCardMouseLeave = () => {
    const card = cardRef.current;
    if (cardRafRef.current) {
      cancelAnimationFrame(cardRafRef.current);
      cardRafRef.current = null;
    }
    cardRectRef.current = null;
    if (!card) return;
    card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)`;
  };

  const handleScrollToServices = () => {
    const el = document.querySelector('.svc-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.location.href = '/services-we-provide';
    }
  };

  // If hero section has not loaded yet, keep background canvas active smoothly
  if (loading && !hero) {
    return (
      <section className="hero">
        <Hero3DCanvas />
        <div className="hero__aurora hero__aurora--cyan"></div>
        <div className="hero__aurora hero__aurora--navy"></div>
        <div className="container hero__in" style={{ minHeight: '600px' }}></div>
      </section>
    );
  }

  // If no hero section exists in database
  if (!hero) {
    return null;
  }

  const currentDynamicWord =
    hero.dynamicWords && hero.dynamicWords.length > 0
      ? hero.dynamicWords[wordIdx % hero.dynamicWords.length]
      : null;

  return (
    <section className="hero">
      {/* 3D WebGL Motion Canvas (Vivid Cyber Wave Grid & Neural Stars) */}
      <Hero3DCanvas />

      {/* Atmospheric Ambient Lighting */}
      <div className="hero__aurora hero__aurora--cyan"></div>
      <div className="hero__aurora hero__aurora--orange"></div>
      <div className="hero__aurora hero__aurora--navy"></div>

      <div className="container hero__in">
        {/* Left Column: Heading & Core Messaging */}
        <div className="hero__content">

          {/* Optional Eyebrow / Badge */}
          {hero.badge && (
            <div className="hero__badge-pill">
              <span>{hero.badge}</span>
            </div>
          )}

          {/* Main Title & Subtitle */}
          <h1 className="hero__title">
            {hero.title && <span>{hero.title} </span>}
            {hero.titleSub && <span className="hero__title-sub">{hero.titleSub}</span>}
            {currentDynamicWord && (
              <div className="hero__dynamic-wrap">
                <span
                  key={wordIdx}
                  className="hero__dynamic-word"
                  style={{ color: currentDynamicWord.color || '#16a1ce' }}
                >
                  {currentDynamicWord.text}
                </span>
              </div>
            )}
          </h1>

          {/* Description */}
          {hero.description && <p className="hero__text">{hero.description}</p>}

          {/* Action Buttons */}
          <div className="hero__actions">
            {/* Primary CTA */}
            {hero.primaryCta?.text && (
              hero.primaryCta.action === 'url' && hero.primaryCta.url ? (
                <Link to={hero.primaryCta.url} className="btn hero__btn-primary">
                  <span>{hero.primaryCta.text}</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14" />
                    <path d="M12 5l7 7-7 7" />
                  </svg>
                </Link>
              ) : (
                <button className="btn hero__btn-primary" onClick={openModal}>
                  <span>{hero.primaryCta.text}</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14" />
                    <path d="M12 5l7 7-7 7" />
                  </svg>
                </button>
              )
            )}

            {/* Secondary CTA */}
            {hero.secondaryCta?.text && (
              <button
                className="btn btn--outline hero__btn-ghost"
                onClick={() => {
                  if (
                    !hero.secondaryCta.url ||
                    hero.secondaryCta.url.startsWith('#') ||
                    hero.secondaryCta.url === '/services-we-provide'
                  ) {
                    handleScrollToServices();
                  } else {
                    window.location.href = hero.secondaryCta.url;
                  }
                }}
              >
                <span>{hero.secondaryCta.text}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 5v14" />
                  <path d="M19 12l-7 7-7-7" />
                </svg>
              </button>
            )}
          </div>

          {/* Features Checklist */}
          {hero.features && hero.features.length > 0 && (
            <ul className="hero__feats">
              {hero.features.map((f, idx) => (
                <li key={idx}>
                  <span>✔</span> {f}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Right Column: 3D Interactive Software Platform Window */}
        <div className="hero__visual">
          <div
            ref={cardRef}
            className="hero__platform-window"
            onMouseEnter={handleCardMouseEnter}
            onMouseMove={handleCardMouseMove}
            onMouseLeave={handleCardMouseLeave}
          >
            {/* Window Header */}
            <div className="hero__window-bar">
              <div className="hero__window-dots">
                <span className="dot dot--red"></span>
                <span className="dot dot--yellow"></span>
                <span className="dot dot--green"></span>
              </div>
              {hero.windowBadge && <div className="hero__window-badge">{hero.windowBadge}</div>}
              {hero.windowLiveStatus && (
                <div className="hero__window-live">
                  <span className="live-ping"></span>
                  <span>{hero.windowLiveStatus}</span>
                </div>
              )}
            </div>

            {/* Window Body */}
            <div className="hero__window-content">

              {/* Uploaded Hero Video / Image Showcase */}
              {((hero.heroMediaType !== 'image' && (hero.heroVideo || '/images/This is what we will be.mp4')) || hero.heroImage) && (
                <div className="hero__window-media-showcase">
                  {hero.heroMediaType !== 'image' ? (
                    <div className="hero__video-box">
                      <video
                        ref={videoRef}
                        src={videoSrcReady ? encodeURI(hero.heroVideo || '/images/This is what we will be.mp4') : undefined}
                        poster={hero.heroVideoPoster || '/images/hero-poster.webp'}
                        autoPlay={!isMobile && hero.heroVideoAutoplay !== false}
                        loop={hero.heroVideoLoop !== false}
                        muted={isMuted}
                        playsInline
                        preload={videoSrcReady ? 'metadata' : 'none'}
                        className="hero__showcase-video"
                        onPlay={() => setIsPlaying(true)}
                        onPause={() => setIsPlaying(false)}
                      />
                      <div className="hero__video-overlay-bar">
                        <div className="hero__video-status">
                          <span className="hero__video-dot"></span>
                          <span className="hero__video-title">BER Live Reel</span>
                        </div>
                        <div className="hero__video-controls">
                          <button
                            type="button"
                            className="hero__video-ctrl-btn"
                            onClick={togglePlayPause}
                            title={isPlaying ? 'Pause video' : 'Play video'}
                            aria-label={isPlaying ? 'Pause video' : 'Play video'}
                          >
                            {isPlaying ? <Pause size={11} /> : <Play size={11} />}
                          </button>
                          <button
                            type="button"
                            className="hero__video-ctrl-btn"
                            onClick={toggleMute}
                            title={isMuted ? 'Unmute video' : 'Mute video'}
                            aria-label={isMuted ? 'Unmute video' : 'Mute video'}
                          >
                            {isMuted ? <VolumeX size={11} /> : <Volume2 size={11} />}
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : hero.heroImage ? (
                    <div className="hero__window-image-showcase">
                      <img
                        src={hero.heroImage}
                        alt={hero.heroImageAlt || hero.title || ''}
                        className="hero__showcase-img"
                        fetchPriority="high"
                      />
                    </div>
                  ) : null}
                </div>
              )}

              {/* Stat Cards */}
              {hero.stats && hero.stats.length > 0 && (
                <div className="hero__stat-grid">
                  {hero.stats.map((st, i) => (
                    <div key={i} className="hero__stat-box">
                      <div className={`hero__stat-icon-wrap icon-${st.color || 'cyan'}`}>
                        {st.icon}
                      </div>
                      <div>
                        <div className="hero__stat-number">{st.value}</div>
                        <div className="hero__stat-name">{st.label}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

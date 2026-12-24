import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { festiveApi } from '../api';
import './FestiveTheme.css';

const FESTIVAL_PRESETS = {
  christmas: {
    id: 'christmas',
    ornamentsImg: '/festive/christmas-ornaments.png',
    heroSleighImg: '/festive/santa-sleigh-gifts.png',
    symbols: ['❄', '❅', '✦'],
    colors: ['#bae6fd', '#e0f2fe', '#fde68a'],
  },
  'new-year': {
    id: 'new-year',
    ornamentsImg: '/festive/christmas-ornaments.png',
    heroSleighImg: '/festive/santa-sleigh-gifts.png',
    symbols: ['✦', '✧', '•'],
    colors: ['#fde047', '#93c5fd', '#c4b5fd'],
  },
};

const getTodayLocalYMD = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export function resolveFestiveState(config) {
  const mode = config?.mode || 'auto';
  if (mode === 'off') return null;

  const todayYMD = getTodayLocalYMD();
  const startDate = (config?.startDate || '').trim();
  const endDate = (config?.endDate || '').trim();

  const matchesDateRange = () => {
    if (startDate && todayYMD < startDate) return false;
    if (endDate && todayYMD > endDate) return false;
    return Boolean(startDate || endDate);
  };

  let activePresetId = config?.preset || 'christmas';

  if (mode === 'always_on') {
    // Active unconditionally
  } else if (mode === 'scheduled') {
    if (!startDate && !endDate) return null;
    if (!matchesDateRange()) return null;
  } else {
    // 'auto' mode: if admin set startDate/endDate, honor that window;
    // otherwise use built-in seasonal windows (Dec 15–26 Christmas, Dec 27–Jan 5 New Year).
    if (startDate || endDate) {
      if (!matchesDateRange()) return null;
    } else {
      const now = new Date();
      const month = now.getMonth() + 1;
      const day = now.getDate();
      if (month === 12 && day >= 15 && day <= 26) {
        activePresetId = config?.preset && config.preset !== 'custom' ? config.preset : 'christmas';
      } else if ((month === 12 && day >= 27) || (month === 1 && day <= 5)) {
        activePresetId = 'new-year';
      } else {
        return null;
      }
    }
  }

  const basePreset = FESTIVAL_PRESETS[activePresetId] || FESTIVAL_PRESETS.christmas;

  return {
    id: activePresetId === 'new-year' ? 'new-year' : 'christmas',
    ornamentsImg: config?.ornamentsImg || basePreset.ornamentsImg,
    heroSleighImg: config?.heroSleighImg || basePreset.heroSleighImg,
    navbarVideoSrc: config?.navbarVideoSrc || '',
    heroVideoSrc: config?.heroVideoSrc || '',
    topLineEnabled: config?.topLineEnabled !== false,
    navbarDecorEnabled: config?.navbarDecorEnabled !== false,
    heroRunnerEnabled: config?.heroRunnerEnabled !== false,
    footerRunnerEnabled: config?.footerRunnerEnabled !== false,
    particlesEnabled: config?.particlesEnabled !== false,
    heroPagesOnly: config?.heroPagesOnly === true,
    runnerPages:
      Array.isArray(config?.runnerPages) && config.runnerPages.length > 0
        ? config.runnerPages
        : ['all'],
    topLineGradient: config?.topLineGradient || '',
    symbols:
      Array.isArray(config?.particleSymbols) && config.particleSymbols.length > 0
        ? config.particleSymbols
        : basePreset.symbols,
    colors:
      Array.isArray(config?.particleColors) && config.particleColors.length > 0
        ? config.particleColors
        : basePreset.colors,
  };
}

const PARTICLES = [
  { left: '6%', size: 12, duration: 11, delay: 0 },
  { left: '14%', size: 10, duration: 14, delay: 2.2 },
  { left: '23%', size: 13, duration: 12, delay: 4.1 },
  { left: '33%', size: 11, duration: 15, delay: 1.3 },
  { left: '44%', size: 10, duration: 13, delay: 5.5 },
  { left: '54%', size: 12, duration: 11.5, delay: 3.0 },
  { left: '65%', size: 10, duration: 14.5, delay: 0.8 },
  { left: '74%', size: 13, duration: 12.5, delay: 4.7 },
  { left: '84%', size: 11, duration: 13.5, delay: 1.9 },
  { left: '93%', size: 12, duration: 11.8, delay: 3.6 },
];

const resolveRoutePageKey = (pathname = '/') => {
  if (pathname === '/') return 'home';
  if (pathname === '/services' || pathname === '/services-we-provide') return 'services';
  if (pathname.startsWith('/services/') || pathname.startsWith('/services-we-provide/')) {
    return 'service-detail';
  }
  if (pathname.startsWith('/about')) return 'about';
  if (pathname.startsWith('/portfolio') || pathname.startsWith('/case-studies')) return 'portfolio';
  if (pathname.startsWith('/news-and-article') || pathname.startsWith('/blog')) return 'news';
  if (pathname.startsWith('/contact')) return 'contact';
  if (pathname.startsWith('/faq')) return 'faq';
  if (pathname.startsWith('/terms') || pathname.startsWith('/privacy')) return 'legal';
  return 'other';
};

const FESTIVE_CACHE_KEY = 'ber_db_festive_v1';

const readCachedFestive = () => {
  try {
    const raw = localStorage.getItem(FESTIVE_CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export default function FestiveTheme() {
  const location = useLocation();
  const [config, setConfig] = useState(() => readCachedFestive());

  useEffect(() => {
    let mounted = true;
    festiveApi
      .getPublicFestive()
      .then((res) => {
        if (mounted && res?.success && res?.data?.festive) {
          setConfig(res.data.festive);
          try {
            localStorage.setItem(FESTIVE_CACHE_KEY, JSON.stringify(res.data.festive));
          } catch {}
        }
      })
      .catch(() => {
        if (mounted) setConfig((prev) => prev || { mode: 'auto' });
      });
    return () => {
      mounted = false;
    };
  }, []);

  const festival = useMemo(() => (config ? resolveFestiveState(config) : null), [config]);

  if (!festival) return null;

  const currentPageKey = resolveRoutePageKey(location.pathname);
  const runnerPages = festival.runnerPages || ['all'];
  const isRunnerAllowedOnPage =
    runnerPages.includes('all') || runnerPages.includes(currentPageKey);
  const isHeroPage = festival.heroPagesOnly ? currentPageKey === 'home' : isRunnerAllowedOnPage;

  return (
    <>
      {/* 1. Zero-height festive top accent line */}
      {festival.topLineEnabled && (
        <div
          className={`fic-festive-top-line fic-festive-top-line--${festival.id}`}
          style={
            festival.topLineGradient ? { backgroundImage: festival.topLineGradient } : undefined
          }
          aria-hidden="true"
        />
      )}

      {/* 2. Navbar Hanging Christmas Ornaments (or Left-to-Right Video) */}
      {festival.navbarDecorEnabled && (
        <div className="fic-festive-navbar-decor" aria-hidden="true">
          {festival.navbarVideoSrc ? (
            <div className="fic-festive-ltr-runner fic-festive-ltr-runner--navbar">
              <video
                className="fic-festive-runner-video"
                src={festival.navbarVideoSrc}
                autoPlay
                loop
                muted
                playsInline
              />
            </div>
          ) : festival.ornamentsImg ? (
            <div
              className="fic-festive-ornaments-strip"
              style={{ backgroundImage: `url(${festival.ornamentsImg})` }}
            />
          ) : null}
        </div>
      )}

      {/* 3. Hero Section Left-to-Right Santa with Gifts (or Video) */}
      {festival.heroRunnerEnabled && isHeroPage && (
        <div className="fic-festive-hero-track" aria-hidden="true">
          <div className="fic-festive-ltr-runner fic-festive-ltr-runner--hero">
            {festival.heroVideoSrc ? (
              <video
                className="fic-festive-runner-video fic-festive-runner-video--hero"
                src={festival.heroVideoSrc}
                autoPlay
                loop
                muted
                playsInline
              />
            ) : festival.heroSleighImg ? (
              <div className="fic-festive-sleigh-bob">
                <span className="fic-festive-sleigh-trail">✦✧</span>
                <img
                  src={festival.heroSleighImg}
                  alt=""
                  className="fic-festive-sleigh-img"
                  loading="eager"
                  decoding="async"
                />
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* 4. Ultra-lightweight ambient snowfall / sparkles */}
      {festival.particlesEnabled && (
        <div className="fic-festive-particles" aria-hidden="true">
          {PARTICLES.map((p, idx) => (
            <span
              key={idx}
              className="fic-festive-particle"
              style={{
                left: p.left,
                fontSize: `${p.size}px`,
                color: festival.colors[idx % festival.colors.length],
                animationDuration: `${p.duration}s`,
                animationDelay: `${p.delay}s`,
              }}
            >
              {festival.symbols[idx % festival.symbols.length]}
            </span>
          ))}
        </div>
      )}
    </>
  );
}

export function FestiveFooterRunner() {
  const { pathname } = useLocation();
  const [config, setConfig] = useState(() => readCachedFestive());

  useEffect(() => {
    let mounted = true;
    festiveApi
      .getPublicFestive()
      .then((res) => {
        if (mounted && res?.success && res?.data?.festive) {
          setConfig(res.data.festive);
          try {
            localStorage.setItem(FESTIVE_CACHE_KEY, JSON.stringify(res.data.festive));
          } catch {}
        }
      })
      .catch(() => {
        if (mounted) setConfig((prev) => prev || { mode: 'auto' });
      });
    return () => {
      mounted = false;
    };
  }, []);

  const festival = useMemo(() => (config ? resolveFestiveState(config) : null), [config]);
  if (!festival || !festival.footerRunnerEnabled) return null;

  const currentPageKey = resolveRoutePageKey(pathname);
  const runnerPages = festival.runnerPages || ['all'];
  const isAllowed = runnerPages.includes('all') || runnerPages.includes(currentPageKey);
  if (!isAllowed) return null;

  return (
    <div className="fic-festive-footer-track" aria-hidden="true">
      <div className="fic-festive-ltr-runner fic-festive-ltr-runner--footer">
        {festival.heroVideoSrc ? (
          <video
            className="fic-festive-runner-video fic-festive-runner-video--hero"
            src={festival.heroVideoSrc}
            autoPlay
            loop
            muted
            playsInline
          />
        ) : festival.heroSleighImg ? (
          <div className="fic-festive-sleigh-bob">
            <span className="fic-festive-sleigh-trail">✦✧</span>
            <img
              src={festival.heroSleighImg}
              alt=""
              className="fic-festive-sleigh-img fic-festive-sleigh-img--footer"
              loading="lazy"
              decoding="async"
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}

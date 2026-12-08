import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { seoApi } from '../api';

// Cache SEO configs in-memory so navigation between pages is instant
const seoCache = new Map();

/**
 * Maps a URL pathname to its corresponding MongoDB Seo pageKey
 */
const getPageKeyFromPath = (pathname) => {
  if (pathname === '/') return 'home';
  if (pathname === '/about-us') return 'about';
  if (pathname === '/services-we-provide') return 'services';
  if (pathname === '/portfolio' || pathname === '/case-studies') return 'portfolio';
  if (pathname === '/news-and-article' || pathname === '/blog') return 'news';
  if (pathname === '/contact-us') return 'contact';
  if (pathname === '/faq') return 'faq';
  if (pathname === '/privacy-policy' || pathname === '/privacy') return 'privacy';
  if (pathname === '/terms-conditions' || pathname === '/terms-and-conditions' || pathname === '/terms') return 'terms';

  // Fallbacks for detail pages
  if (pathname.startsWith('/services-we-provide/')) return 'services';
  if (pathname.startsWith('/news-and-article/') || pathname.startsWith('/blog/')) return 'news';

  return 'home';
};

/**
 * Helper to update or create an HTML <meta> tag by name or property attribute
 */
const setMetaTag = (attributeName, attributeValue, content) => {
  if (!content) return;
  let element = document.querySelector(`meta[${attributeName}="${attributeValue}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attributeName, attributeValue);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
};

/**
 * Helper to update or create the <link rel="canonical"> tag
 */
const setCanonicalUrl = (url) => {
  if (!url) return;
  let element = document.querySelector('link[rel="canonical"]');
  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', 'canonical');
    document.head.appendChild(element);
  }
  element.setAttribute('href', url);
};

/**
 * SeoHeadManager - 100% Dynamic SEO & Meta Tags Manager
 * Dynamically updates document.title, meta description, keywords, robots,
 * canonical URLs, Open Graph (WhatsApp/FB/LinkedIn), and Twitter cards.
 */
export default function SeoHeadManager() {
  const location = useLocation();
  const lastPathRef = useRef('');

  useEffect(() => {
    const pathname = location.pathname;

    // Skip admin portal routes
    if (pathname.startsWith('/admin')) {
      document.title = 'Admin Portal | BER Services';
      return;
    }

    lastPathRef.current = pathname;
    const pageKey = getPageKeyFromPath(pathname);
    const isDetailRoute =
      pathname.startsWith('/services-we-provide/') ||
      pathname.startsWith('/news-and-article/') ||
      pathname.startsWith('/blog/');

    // Function to apply SEO data to document <head>
    const applySeo = (seo) => {
      if (!seo) return;

      // On dynamic detail routes, ServiceDetail / NewsDetail manage specific title, description & canonical
      if (!isDetailRoute) {
        // 1. Meta Page Title
        if (seo.title) {
          document.title = seo.title;
        }

        // 2. Meta Description
        if (seo.description) {
          setMetaTag('name', 'description', seo.description);
        }

        // 3. Focus Target Keywords
        if (Array.isArray(seo.keywords) && seo.keywords.length > 0) {
          setMetaTag('name', 'keywords', seo.keywords.join(', '));
        }
      }

      // 4. Canonical URL (Detail routes MUST always use self-referencing canonical, never parent listing URL)
      const selfUrl = typeof window !== 'undefined' ? `${window.location.origin}${pathname}` : '';
      const canonical = isDetailRoute ? selfUrl : (seo.canonicalUrl || selfUrl);
      if (canonical) {
        setCanonicalUrl(canonical);
      }

      // 5. Robots Indexing
      if (seo.robots) {
        setMetaTag('name', 'robots', seo.robots);
      }

      // 6. Open Graph (Social Sharing Cards: WhatsApp, Facebook, LinkedIn)
      if (!isDetailRoute) {
        setMetaTag('property', 'og:title', seo.ogTitle || seo.title || '');
        setMetaTag('property', 'og:description', seo.ogDescription || seo.description || '');
      }
      setMetaTag('property', 'og:url', canonical);
      setMetaTag('property', 'og:type', 'website');
      setMetaTag('property', 'og:site_name', 'BER Services');

      if (seo.ogImage) {
        const fullImg = seo.ogImage.startsWith('http')
          ? seo.ogImage
          : `${typeof window !== 'undefined' ? window.location.origin : ''}${seo.ogImage}`;
        setMetaTag('property', 'og:image', fullImg);
        setMetaTag('name', 'twitter:image', fullImg);
      }

      // 7. Twitter Cards
      setMetaTag('name', 'twitter:card', seo.twitterCard || 'summary_large_image');
      setMetaTag('name', 'twitter:title', seo.ogTitle || seo.title || '');
      setMetaTag('name', 'twitter:description', seo.ogDescription || seo.description || '');
    };

    // Use cached data if available
    if (seoCache.has(pageKey)) {
      applySeo(seoCache.get(pageKey));
    }

    // Fetch latest dynamic SEO from MongoDB API
    let isMounted = true;
    seoApi
      .getSeoByPage(pageKey)
      .then((res) => {
        if (isMounted && res?.success && res?.data?.seo) {
          const seoData = res.data.seo;
          seoCache.set(pageKey, seoData);
          if (lastPathRef.current === pathname) {
            applySeo(seoData);
          }
        }
      })
      .catch((err) => {
        console.warn(`[SEO Manager] Notice loading SEO for "${pageKey}":`, err?.message || err);
      });

    return () => {
      isMounted = false;
    };
  }, [location.pathname]);

  return null;
}

import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Mail } from 'lucide-react';
import { company, nav, services } from '../config/siteConfig';
import { INDUSTRIES_DATA } from '../data/industriesData';
import { SUB_SERVICES_NAV_FALLBACK } from '../data/subServicesNavFallback';
import { images } from '../config/images';
import { useConsult } from '../context/ConsultContext';
import { serviceApi } from '../api';
import { FacebookIcon, InstagramIcon, LinkedInIcon, WhatsAppIcon } from './SocialIcons';
import './Header.css';

export default function Header() {
  const [mobile, setMobile] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [servicesList, setServicesList] = useState(services);
  const [openMega, setOpenMega] = useState(null);
  const { openModal } = useConsult();
  const location = useLocation();

  const lastScrollY = useRef(0);
  const sentinelRef = useRef(null);

  const close = () => {
    setMobile(false);
    setOpenMega(null);
  };

  // Fetch dynamic services for dropdown
  useEffect(() => {
    let isMounted = true;
    serviceApi.getPublicServices().then((res) => {
      if (isMounted && res?.success && Array.isArray(res?.data?.services) && res.data.services.length > 0) {
        setServicesList(res.data.services);
      }
    }).catch(() => { });
    return () => {
      isMounted = false;
    };
  }, []);

  // Close mobile drawer on route navigation
  useEffect(() => {
    close();
  }, [location.pathname]);

  // 1. IntersectionObserver observing top sentinel to guarantee top state reset
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsScrolled(false);
          setIsHidden(false);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  // 2. High-performance scroll listener: hide on scroll down, reveal on scroll up
  useEffect(() => {
    let ticking = false;
    const threshold = 8; // minimum delta to avoid jitter

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // When near the top, always show full header
      if (currentScrollY <= 25) {
        setIsScrolled(false);
        setIsHidden(false);
        lastScrollY.current = currentScrollY;
        ticking = false;
        return;
      }

      // Past 35px: enable frosted glass & compact mode
      setIsScrolled(true);

      // Never hide while mobile menu is open
      if (mobile) {
        setIsHidden(false);
        lastScrollY.current = currentScrollY;
        ticking = false;
        return;
      }

      const diff = currentScrollY - lastScrollY.current;

      if (Math.abs(diff) >= threshold) {
        if (diff > 0 && currentScrollY > 100) {
          // Scrolling DOWN -> smoothly hide navbar
          setIsHidden(true);
        } else if (diff < 0) {
          // Scrolling UP -> smoothly reveal navbar
          setIsHidden(false);
        }
        lastScrollY.current = currentScrollY;
      }

      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(handleScroll);
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [mobile]);

  return (
    <>
      {/* Top Sentinel for IntersectionObserver */}
      <div ref={sentinelRef} id="top-sentinel" className="hd-sentinel" />

      <header
        className={`hd ${isScrolled ? 'hd--scrolled' : ''} ${isHidden ? 'hd--hidden' : 'hd--visible'
          }`}
      >
        {/* Top Announcement & Quick Contact Bar */}
        <div className="hd__top">
          <div className="container hd__top-in">
            <div className="hd__social">
              <a
                href="https://www.facebook.com/people/Find-Injury-Care/61581088291026/"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                title="Follow us on Facebook"
                className="hd__social-link hd__social-link--fb"
              >
                <FacebookIcon size={14} className="hd__social-icon" />
                <span>Facebook</span>
              </a>
              <a
                href="https://www.instagram.com/findinjurycare/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                title="Follow us on Instagram"
                className="hd__social-link hd__social-link--ig"
              >
                <InstagramIcon size={14} className="hd__social-icon" />
                <span>Instagram</span>
              </a>
              <a
                href="https://www.linkedin.com/company/find-injury-care/home/"
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                title="Connect on LinkedIn"
                className="hd__social-link hd__social-link--li"
              >
                <LinkedInIcon size={14} className="hd__social-icon" />
                <span>LinkedIn</span>
              </a>
            </div>
            <div className="hd__contact">
              <a
                href={company.whatsapp}
                target="_blank"
                rel="noreferrer"
                className="hd__contact-link hd__contact-link--wa"
                title="Chat with us on WhatsApp"
              >
                <WhatsAppIcon size={14} className="hd__contact-icon hd__contact-icon--wa" />
                <span>Chat with us</span>
              </a>
              <a href={`mailto:${company.email}`} className="hd__contact-link" title="Email us directly">
                <Mail size={14} className="hd__contact-icon" />
                <span>Email us</span>
              </a>
            </div>
          </div>
        </div>

        {/* Main Navigation Bar */}
        <div className="hd__main">
          <div className="container hd__main-in">
            <Link to="/" className="hd__logo" onClick={close} aria-label="BER Services Home">
              <img src="/images/logo.webp" alt={company.name} width="116" height="40" />
            </Link>

            {/* Modern Animated Burger Button */}
            <button
              className={`hd__burger ${mobile ? 'is-open' : ''}`}
              onClick={() => setMobile(!mobile)}
              aria-label="Toggle navigation"
            >
              <span className="hd__burger-line"></span>
              <span className="hd__burger-line"></span>
              <span className="hd__burger-line"></span>
            </button>

            {/* Desktop & Mobile Navigation Links */}
            <nav className={`hd__nav ${mobile ? 'is-open' : ''}`}>
              <ul>
                {nav.map((n) => {
                  const ddKey = n.dropdown === 'industries' ? 'industries' : n.dropdown ? 'services' : null;
                  const bySlug = Object.fromEntries(servicesList.map((s) => [s.slug, s]));
                  const getSubs = (slug) => {
                    const svc = bySlug[slug];
                    if (svc && Array.isArray(svc.subServices) && svc.subServices.length > 0) {
                      return svc.subServices;
                    }
                    return SUB_SERVICES_NAV_FALLBACK[slug] || [];
                  };

                  const serviceCols = [
                    ['website-designing-development', 'branding-graphic-design-services'],
                    ['ecommerce-website-development', 'mobile-app-development'],
                    ['custom-software-development', 'ai-automation-services'],
                    ['digital-marketing'],
                  ];

                  const industryCols = [
                    {
                      heading: 'Healthcare & RCM',
                      slugs: [
                        'healthcare-medical-software-website-development',
                        'medical-billing-rcm-digital-solutions',
                      ],
                    },
                    {
                      heading: 'Finance, Education & Legal',
                      slugs: [
                        'fintech-financial-services-web-mobile-engineering',
                        'edtech-higher-education-portal-lms-development',
                        'legal-personal-injury-practice-websites-local-seo',
                      ],
                    },
                    {
                      heading: 'Retail & Consumer Brands',
                      slugs: [
                        'retail-d2c-ecommerce-growth-development-solutions',
                        'fmcg-consumer-brands-ecommerce-packaging-solutions',
                      ],
                    },
                    {
                      heading: 'Industrial & Real Estate',
                      slugs: [
                        'automotive-manufacturing-erp-dealer-network-solutions',
                        'real-estate-construction-portals-lead-generation',
                      ],
                    },
                  ];

                  const indBySlug = Object.fromEntries(INDUSTRIES_DATA.map((i) => [i.slug, i]));

                  const SHORT_SUB_LABELS = {
                    'custom-nextjs-react-web-development-services': 'Custom Next.js & React Web',
                    'wordpress-cms-website-development-services': 'WordPress & CMS Websites',
                    'ui-ux-web-design-prototyping-services': 'UI/UX Design & Prototyping',
                    'website-redesign-core-web-vitals-speed-optimization': 'Redesign & Speed Optimization',
                    'b2b-enterprise-corporate-website-development': 'B2B Enterprise Websites',
                    'shopify-store-design-development-services': 'Shopify Store Development',
                    'woocommerce-website-development-services': 'WooCommerce Development',
                    'custom-headless-ecommerce-development': 'Headless eCommerce',
                    'b2b-wholesale-ecommerce-portal-development': 'B2B Wholesale Portals',
                    'payment-gateway-erp-integration-services': 'Payment & ERP Integration',
                    'native-ios-android-app-development-services': 'Native iOS & Android Apps',
                    'flutter-cross-platform-mobile-app-development': 'Flutter Cross-Platform Apps',
                    'on-demand-delivery-booking-app-development': 'On-Demand & Booking Apps',
                    'mobile-app-ui-ux-design-prototyping': 'Mobile App UI/UX Design',
                    'app-maintenance-upgrades-app-store-optimization': 'App Maintenance & ASO',
                    'saas-product-mvp-development-services': 'SaaS & MVP Development',
                    'custom-crm-erp-software-development': 'Custom CRM & ERP Software',
                    'enterprise-cloud-api-integration-services': 'Cloud & API Integration',
                    'legacy-software-modernization-migration': 'Legacy Software Migration',
                    'dedicated-software-engineering-staff-augmentation': 'Dedicated Engineering Teams',
                    'technical-on-page-seo-services': 'Technical & On-Page SEO',
                    'local-seo-google-business-profile-management': 'Local SEO & Google Profile',
                    'ai-search-generative-engine-optimization-geo-services': 'AI Search & GEO Optimization',
                    'google-ads-ppc-campaign-management': 'Google Ads & PPC',
                    'meta-instagram-performance-marketing-services': 'Meta & Instagram Ads',
                    'conversion-rate-optimization-cro-services': 'Conversion Rate Opt. (CRO)',
                    'logo-design-visual-identity-systems': 'Logo & Visual Identity',
                    'brand-guidelines-corporate-style-kits': 'Brand Guidelines & Kits',
                    'fmcg-product-packaging-label-design': 'FMCG Packaging & Labels',
                    'social-media-ad-creative-design-services': 'Social & Ad Creatives',
                    'corporate-brochures-investor-pitch-deck-design': 'Brochures & Pitch Decks',
                    'custom-ai-chatbots-voice-agent-development': 'AI Chatbots & Voice Agents',
                    'llm-rag-enterprise-knowledge-base-integration': 'LLM & RAG Knowledge Base',
                    'business-workflow-process-automation-services': 'Workflow Automation',
                    'ai-lead-qualification-crm-automation': 'AI Lead & CRM Automation',
                    'ai-business-intelligence-data-analytics-dashboards': 'AI BI & Analytics Dashboards',
                  };

                  return (
                    <li
                      key={n.to}
                      className={`${ddKey ? 'has-dd' : ''} ${openMega === ddKey ? 'is-mega-open' : ''}`}
                      onMouseEnter={() => ddKey && setOpenMega(ddKey)}
                      onMouseLeave={() => ddKey && setOpenMega(null)}
                    >
                      <NavLink
                        to={n.to}
                        end={n.to === '/'}
                        onClick={close}
                        className={({ isActive }) => (isActive ? 'active' : '')}
                      >
                        <span>{n.label}</span>
                        {ddKey && <ChevronDown size={14} className="hd__dd-chevron" />}
                      </NavLink>

                      {ddKey === 'services' && (
                        <div className="hd__mega" role="region" aria-label="Services Mega Menu">
                          <div className="container hd__mega-grid">
                            {serviceCols.map((colSlugs, cIdx) => (
                              <div key={cIdx} className="hd__mega-col">
                                {colSlugs.map((slug) => {
                                  const svc = bySlug[slug];
                                  if (!svc) return null;
                                  const subs = getSubs(slug);
                                  return (
                                    <div key={slug} className="hd__mega-group">
                                      <Link
                                        to={`/services/${slug}`}
                                        className="hd__mega-heading"
                                        onClick={close}
                                      >
                                        {svc.title}
                                      </Link>
                                      <ul className="hd__mega-list">
                                        {subs.map((sub) => (
                                          <li key={sub.slug}>
                                            <Link
                                              to={`/services/${slug}/${sub.slug}`}
                                              onClick={close}
                                              title={sub.title}
                                            >
                                              {SHORT_SUB_LABELS[sub.slug] || sub.title}
                                            </Link>
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  );
                                })}
                              </div>
                            ))}

                            <div className="hd__mega-promo">
                              <span className="hd__mega-promo-tag">7 Practices • 36 Solutions</span>
                              <h4>Grow Your Business</h4>
                              <p>
                                Create high-converting websites, mobile apps, and AI-driven digital solutions for your brand.
                              </p>
                              <button
                                type="button"
                                className="hd__mega-promo-btn"
                                onClick={() => {
                                  openModal();
                                  close();
                                }}
                              >
                                Get Started →
                              </button>
                            </div>
                          </div>
                        </div>
                      )}

                      {ddKey === 'industries' && (
                        <div className="hd__mega" role="region" aria-label="Industries Mega Menu">
                          <div className="container hd__mega-grid">
                            {industryCols.map((col) => (
                              <div key={col.heading} className="hd__mega-col">
                                <div className="hd__mega-group">
                                  <Link
                                    to="/industries"
                                    className="hd__mega-heading"
                                    onClick={close}
                                  >
                                    {col.heading}
                                  </Link>
                                  <ul className="hd__mega-list">
                                    {col.slugs.map((slug) => {
                                      const ind = indBySlug[slug];
                                      if (!ind) return null;
                                      return (
                                        <li key={slug}>
                                          <Link
                                            to={`/industries/${ind.slug}`}
                                            onClick={close}
                                            title={ind.title}
                                          >
                                            {ind.shortTitle}
                                          </Link>
                                        </li>
                                      );
                                    })}
                                  </ul>
                                </div>
                              </div>
                            ))}

                            <div className="hd__mega-promo">
                              <span className="hd__mega-promo-tag">9 Core Verticals</span>
                              <h4>Industry-Ready Systems</h4>
                              <p>
                                Explore compliance-ready software, portals, and growth systems tailored to your sector.
                              </p>
                              <button
                                type="button"
                                className="hd__mega-promo-btn"
                                onClick={() => {
                                  openModal();
                                  close();
                                }}
                              >
                                Get Started →
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
              <button
                className="hd__cta"
                onClick={() => {
                  openModal();
                  close();
                }}
              >
                <span>Get Free Consultation</span>
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Spacer to prevent content jump below fixed navbar */}
      <div className={`hd-spacer ${isScrolled ? 'hd-spacer--compact' : ''}`} />
    </>
  );
}

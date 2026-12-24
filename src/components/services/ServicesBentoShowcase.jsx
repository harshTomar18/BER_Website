import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check } from 'lucide-react';
import { useConsult } from '../../context/ConsultContext';
import OdometerNumber from '../OdometerNumber';
import { resolveMainServiceImage } from '../../utils/serviceImageMap';
import './ServicesBentoShowcase.css';

export default function ServicesBentoShowcase({ services = [] }) {
  const { openModal } = useConsult();

  if (!Array.isArray(services) || services.length === 0) return null;

  const s0 = services[0] || {};
  const s1 = services[1];
  const s2 = services[2];
  const s3 = services[3];
  const s4 = services[4];
  const s5 = services[5];
  const s6 = services[6];

  const getImg = (svc, fallback) => resolveMainServiceImage(svc, fallback);

  const renderStandardCard = (svc, fallbackImg) => {
    if (!svc) return null;
    const subs = Array.isArray(svc.subServices) ? svc.subServices : [];
    return (
      <Link
        key={svc._id || svc.slug}
        to={`/services-we-provide/${svc.slug}`}
        className="svb-card svb-card--link"
      >
        <div className="svb-wide-media">
          <img src={getImg(svc, fallbackImg)} alt={svc.title} />
          <span className="svb-live-pill">
            <span className="svb-live-dot" />
            {subs.length > 0 ? `${subs.length} Solutions` : svc.badge || 'Specialized'}
          </span>
        </div>

        <div className="svb-card-body">
          <div className="svb-card-title-row">
            <h3 className="svb-card-title">{svc.title}</h3>
            <ArrowUpRight size={17} className="svb-card-arrow" />
          </div>
          <p className="svb-card-desc">{svc.short}</p>
        </div>
      </Link>
    );
  };

  const renderWideCard = (svc, fallbackImg) => {
    if (!svc) return null;
    const subs = Array.isArray(svc.subServices) ? svc.subServices.slice(0, 3) : [];
    return (
      <Link
        key={svc._id || svc.slug}
        to={`/services-we-provide/${svc.slug}`}
        className="svb-card svb-card--wide svb-card--link"
      >
        <div className="svb-wide-thumb">
          <img src={getImg(svc, fallbackImg)} alt={svc.title} />
        </div>
        <div className="svb-wide-content">
          <div className="svb-card-title-row">
            <span className="svb-wide-eyebrow">{svc.badge || 'Practice Area'}</span>
            <ArrowUpRight size={17} className="svb-card-arrow" />
          </div>
          <h3 className="svb-card-title">{svc.title}</h3>
          <p className="svb-card-desc">{svc.short}</p>
          {subs.length > 0 && (
            <div className="svb-wide-chips">
              {subs.map((sub) => (
                <span key={sub.slug} className="svb-wide-chip">
                  <Check size={11} strokeWidth={2.8} />
                  {sub.title}
                </span>
              ))}
            </div>
          )}
        </div>
      </Link>
    );
  };

  return (
    <section className="svb-section" aria-label="Services Bento Showcase">
      <div className="container">
        <div className="svb-grid">
          {/* Box 1: Service #1 (Website Designing & Development — Left Tall Card) */}
          <div className="svb-tall-card">
            <img
              src={getImg(s0, '/images/services/cards/website-designing-development.jpg')}
              alt={s0.title || 'Website Designing & Development'}
              className="svb-tall-bg"
              loading="eager"
            />
            <div className="svb-tall-overlay" />

            <div className="svb-tall-content">
              <div className="svb-tall-top">
                <span className="svb-tall-badge">
                  {s0.badge || 'Modern Web Engineering'}
                </span>
                <h2 className="svb-tall-title">
                  {s0.title || 'Website Designing & Development'}
                </h2>
                <p className="svb-tall-sub">
                  {s0.short ||
                    'Custom, responsive, and SEO-ready websites engineered for speed and business growth.'}
                </p>
              </div>

              <div className="svb-tall-bottom">
                <div className="svb-trust-row">
                  <div className="svb-avatar-stack">
                    {[s0, s1 || s0, s2 || s0].map((item, idx) => (
                      <img
                        key={item.slug || idx}
                        src={getImg(item, '/images/services/cards/website-designing-development.jpg')}
                        alt=""
                        className="svb-avatar-dot"
                      />
                    ))}
                  </div>
                  <span className="svb-trust-text">
                    {Array.isArray(s0.subServices) && s0.subServices.length > 0
                      ? `${s0.subServices.length} Specialized Solutions • 500+ Projects`
                      : 'Trusted by 500+ growing businesses'}
                  </span>
                </div>

                <div className="svb-tall-actions">
                  <Link
                    to={`/services-we-provide/${s0.slug || ''}`}
                    className="svb-tall-cta"
                  >
                    Explore {s0.galleryLabel || 'Web Development'} →
                  </Link>
                  <button
                    type="button"
                    onClick={openModal}
                    className="svb-tall-cta-outline"
                  >
                    Get Free Consultation
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Box 2: Service #2 (eCommerce Website Development) */}
          {renderStandardCard(s1, '/images/services/cards/ecommerce-website-development.jpg')}

          {/* Box 3: Service #3 (Mobile App Development) */}
          {renderStandardCard(s2, '/images/services/cards/mobile-app-development.jpg')}

          {/* Box 4: Service #4 (Custom Software Development) */}
          {renderStandardCard(s3, '/images/services/cards/custom-software-development.jpg')}

          {/* Box 5: Service #5 (Digital Marketing with 98% Gauge) */}
          {s4 && (
            <Link
              to={`/services-we-provide/${s4.slug}`}
              className="svb-card svb-card--gauge svb-card--link"
            >
              <div className="svb-gauge-wrap">
                <svg viewBox="0 0 220 120" className="svb-gauge-svg" aria-hidden="true">
                  <defs>
                    <linearGradient id="svbGaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#D5DFEA" />
                      <stop offset="55%" stopColor="#1A7FA4" />
                      <stop offset="100%" stopColor="#1B2452" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M 24 104 A 86 86 0 0 1 196 104"
                    fill="none"
                    stroke="#F4F7FA"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 24 104 A 86 86 0 0 1 188 76"
                    fill="none"
                    stroke="url(#svbGaugeGrad)"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="svb-gauge-val"><OdometerNumber value="98%" /></div>
                <div className="svb-gauge-labels">
                  <span>Traffic</span>
                  <span>Conversion</span>
                </div>
              </div>

              <div className="svb-card-body">
                <div className="svb-card-title-row">
                  <h3 className="svb-card-title">{s4.title}</h3>
                  <ArrowUpRight size={17} className="svb-card-arrow" />
                </div>
                <p className="svb-card-desc">{s4.short}</p>
              </div>
            </Link>
          )}
        </div>

        {/* Bottom Bento Row: Box 6 (Branding) & Box 7 (AI Automation) */}
        {(s5 || s6) && (
          <div className="svb-bottom-grid">
            {renderWideCard(s5, '/images/services/cards/branding-graphic-design-services.jpg')}
            {renderWideCard(s6, '/images/services/cards/ai-automation-services.jpg')}
          </div>
        )}
      </div>
    </section>
  );
}

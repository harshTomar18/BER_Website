import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check } from 'lucide-react';
import { useConsult } from '../../context/ConsultContext';
import OdometerNumber from '../OdometerNumber';
import { resolveSubServiceImage } from '../../utils/serviceImageMap';
import './ServicesBentoShowcase.css';

export default function SubServicesBentoShowcase({
  subServices = [],
  parentSlug = '',
  categoryTitle = '',
}) {
  const { openModal } = useConsult();

  if (!Array.isArray(subServices) || subServices.length === 0) return null;

  const s0 = subServices[0];
  const s1 = subServices[1];
  const s2 = subServices[2];
  const s3 = subServices[3];
  const s4 = subServices[4];
  const extraSubs = subServices.slice(5);

  const getImg = (sub) => resolveSubServiceImage(sub, parentSlug);

  const renderStandardCard = (sub, idx) => {
    if (!sub) return null;
    const num = String(idx + 1).padStart(2, '0');
    return (
      <Link
        key={sub._id || sub.slug}
        to={`/services/${parentSlug}/${sub.slug}`}
        className="svb-card svb-card--link"
      >
        <div className="svb-wide-media">
          <img src={getImg(sub)} alt={sub.title} loading="lazy" />
          <span className="svb-live-pill">
            <span className="svb-live-dot" />
            {sub.badge ? `${num} • ${sub.badge}` : `${num} • Specialized`}
          </span>
        </div>

        <div className="svb-card-body">
          <div className="svb-card-title-row">
            <h3 className="svb-card-title">{sub.title}</h3>
            <ArrowUpRight size={17} className="svb-card-arrow" />
          </div>
          {sub.short && <p className="svb-card-desc">{sub.short}</p>}
        </div>
      </Link>
    );
  };

  const renderWideCard = (sub, idx) => {
    if (!sub) return null;
    const num = String(idx + 1).padStart(2, '0');
    const highlights = Array.isArray(sub.techStack)
      ? sub.techStack.slice(0, 3)
      : [];
    return (
      <Link
        key={sub._id || sub.slug}
        to={`/services/${parentSlug}/${sub.slug}`}
        className="svb-card svb-card--wide svb-card--link"
      >
        <div className="svb-wide-thumb">
          <img src={getImg(sub)} alt={sub.title} loading="lazy" />
        </div>
        <div className="svb-wide-content">
          <div className="svb-card-title-row">
            <span className="svb-wide-eyebrow">
              {sub.badge ? `${num} • ${sub.badge}` : `${num} • Specialized Solution`}
            </span>
            <ArrowUpRight size={17} className="svb-card-arrow" />
          </div>
          <h3 className="svb-card-title">{sub.title}</h3>
          {sub.short && <p className="svb-card-desc">{sub.short}</p>}
          {highlights.length > 0 && (
            <div className="svb-wide-chips">
              {highlights.map((tech, tIdx) => (
                <span key={tIdx} className="svb-wide-chip">
                  <Check size={11} strokeWidth={2.8} />
                  {tech.name || tech}
                </span>
              ))}
            </div>
          )}
        </div>
      </Link>
    );
  };

  return (
    <section
      className="svb-section"
      id="sub-services-grid"
      aria-label={`${categoryTitle} Sub-Services`}
      style={{ paddingTop: '48px', paddingBottom: '56px' }}
    >
      <div className="container">
        <div className="svc-l1-header" style={{ marginBottom: '28px' }}>
          <span className="svc-eyebrow-dark">Specialized Solutions</span>
          <h2 className="svc-h2-dark">Explore {categoryTitle} Services</h2>
          <p className="svc-sub-dark">
            Select any specialized service below to explore its full deliverables, workflow, use cases, and FAQs.
          </p>
        </div>

        <div className="svb-grid">
          {/* Box 1: Sub-Service #1 (Left Tall Espresso Card) */}
          {s0 && (
            <div className="svb-tall-card">
              <img
                src={getImg(s0)}
                alt={s0.title}
                className="svb-tall-bg"
                loading="eager"
              />
              <div className="svb-tall-overlay" />

              <div className="svb-tall-content">
                <div className="svb-tall-top">
                  <span className="svb-tall-badge">
                    {s0.badge || '01 • Featured Solution'}
                  </span>
                  <h3 className="svb-tall-title">{s0.title}</h3>
                  {s0.short && <p className="svb-tall-sub">{s0.short}</p>}
                </div>

                <div className="svb-tall-bottom">
                  <div className="svb-trust-row">
                    <div className="svb-avatar-stack">
                      {subServices.slice(0, 3).map((item, idx) => (
                        <img
                          key={item.slug || idx}
                          src={getImg(item)}
                          alt=""
                          className="svb-avatar-dot"
                        />
                      ))}
                    </div>
                    <span className="svb-trust-text">
                      {subServices.length} Specialized Solutions • Production-Ready
                    </span>
                  </div>

                  <div className="svb-tall-actions">
                    <Link
                      to={`/services/${parentSlug}/${s0.slug}`}
                      className="svb-tall-cta"
                    >
                      Explore Solution Details →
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
          )}

          {/* Box 2: Sub-Service #2 */}
          {renderStandardCard(s1, 1)}

          {/* Box 3: Sub-Service #3 */}
          {renderStandardCard(s2, 2)}

          {/* Box 4: Sub-Service #4 */}
          {renderStandardCard(s3, 3)}

          {/* Box 5: Sub-Service #5 (98% Benchmark Gauge Card) */}
          {s4 && (
            <Link
              to={`/services/${parentSlug}/${s4.slug}`}
              className="svb-card svb-card--gauge svb-card--link"
            >
              <div className="svb-gauge-wrap">
                <svg viewBox="0 0 220 120" className="svb-gauge-svg" aria-hidden="true">
                  <defs>
                    <linearGradient id="svbSubGaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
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
                    stroke="url(#svbSubGaugeGrad)"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="svb-gauge-val"><OdometerNumber value="98%" /></div>
                <div className="svb-gauge-labels">
                  <span>Reliability</span>
                  <span>ROI</span>
                </div>
              </div>

              <div className="svb-card-body">
                <div className="svb-card-title-row">
                  <h3 className="svb-card-title">{s4.title}</h3>
                  <ArrowUpRight size={17} className="svb-card-arrow" />
                </div>
                {s4.short && <p className="svb-card-desc">{s4.short}</p>}
              </div>
            </Link>
          )}
        </div>

        {/* Bottom Row for 6th+ Sub-Services (e.g. Digital Marketing) */}
        {extraSubs.length > 0 && (
          <div
            className="svb-bottom-grid"
            style={extraSubs.length === 1 ? { gridTemplateColumns: '1fr' } : undefined}
          >
            {extraSubs.map((sub, idx) => renderWideCard(sub, idx + 5))}
          </div>
        )}
      </div>
    </section>
  );
}

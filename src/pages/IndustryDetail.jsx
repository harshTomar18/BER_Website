import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Layers,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import ServiceBreadcrumb from '../components/services/ServiceBreadcrumb';
import OdometerNumber from '../components/OdometerNumber';
import ServiceCTA from '../components/services/ServiceCTA';
import NotFound from './NotFound';
import { INDUSTRIES_DATA, getIndustryBySlug } from '../data/industriesData';
import { useConsult } from '../context/ConsultContext';
import '../components/services/ServicesArchitecture.css';
import './Industries.css';

export default function IndustryDetail() {
  const { slug } = useParams();
  const { openModal } = useConsult();
  const [openFaq, setOpenFaq] = useState(0);

  const industry = getIndustryBySlug(slug);

  useEffect(() => {
    window.scrollTo(0, 0);
    setOpenFaq(0);
    if (!industry) return;

    document.title = industry.metaTitle;
    const setMeta = (attr, key, val) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', val);
    };
    setMeta('name', 'description', industry.metaDescription);
    setMeta('property', 'og:title', industry.metaTitle);
    setMeta('property', 'og:description', industry.metaDescription);
    setMeta('name', 'twitter:title', industry.metaTitle);
    setMeta('name', 'twitter:description', industry.metaDescription);
  }, [industry]);

  if (!industry) {
    return <NotFound />;
  }

  const otherIndustries = INDUSTRIES_DATA.filter((i) => i.slug !== industry.slug).slice(0, 3);

  return (
    <div className="ind-page" key={industry.slug}>
      {/* Hero */}
      <section className="svc-hero">
        <div className="container">
          <ServiceBreadcrumb
            items={[
              { label: 'Industries', to: '/industries' },
              { label: industry.shortTitle },
            ]}
          />

          <div className="svc-hero__grid">
            <div>
              <div className="svc-hero__eyebrow">
                <Layers size={14} />
                <span>{industry.eyebrow}</span>
              </div>
              <h1 className="svc-hero__title">{industry.title}</h1>
              <p className="svc-hero__sub">{industry.tagline}</p>

              <div className="svc-hero__actions">
                <button type="button" className="svc-btn-primary" onClick={openModal}>
                  <span>Request Industry Consultation</span>
                  <ArrowRight size={17} />
                </button>
                <a href="#industry-deliverables" className="svc-btn-outline">
                  <span>View Deliverables</span>
                </a>
              </div>

              {Array.isArray(industry.metrics) && (
                <div className="svc-hero__metrics">
                  {industry.metrics.map((m) => (
                    <div key={m.label}>
                      <div className="svc-hero__metric-val"><OdometerNumber value={m.value} immediate /></div>
                      <div className="svc-hero__metric-lbl">{m.label}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="ind-hero-3d-stage">
              <div className="ind-hero-3d-card">
                <img src={industry.image} alt={industry.title} loading="eager" />
              </div>

              {industry.metrics?.[0] && (
                <div className="ind-float-chip ind-float-chip--top" aria-hidden="true">
                  <span className="ind-float-chip__icon">
                    <Sparkles size={15} />
                  </span>
                  <div>
                    <div className="ind-float-chip__val"><OdometerNumber value={industry.metrics[0].value} immediate /></div>
                    <div className="ind-float-chip__lbl">{industry.metrics[0].label}</div>
                  </div>
                </div>
              )}

              <div className="ind-float-chip ind-float-chip--bottom" aria-hidden="true">
                <span className="ind-float-chip__icon">
                  <ShieldCheck size={15} />
                </span>
                <div>
                  <div className="ind-float-chip__val">{industry.badge}</div>
                  <div className="ind-float-chip__lbl">Production-Ready Stack</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Industry Challenges We Solve — 3D Floating Cards */}
      <section className="ind-band">
        <div className="container">
          <div className="ind-grid-header">
            <span className="svc-eyebrow-dark">Challenges We Solve</span>
            <h2 className="svc-h2-dark">Key Bottlenecks in {industry.shortTitle}</h2>
            <p className="svc-sub-dark">
              We engineer systems that directly address operational friction, compliance demands, and buyer conversion gaps.
            </p>
          </div>

          <div className="ind-challenges-bento">
            {industry.challenges.map((c, idx) => (
              <div key={c.title} className="ind-feature-card">
                <div className="ind-bento-card__top">
                  <span className="ind-feature-card__icon" aria-hidden="true">
                    <AlertCircle size={18} />
                  </span>
                  <span className="ind-bento-card__num">{String(idx + 1).padStart(2, '0')}</span>
                </div>
                <h3 className="ind-feature-card__title">{c.title}</h3>
                <p className="ind-feature-card__desc">{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What We Build & Deliver — 3D Floating + Bento Grid */}
      <section className="ind-band ind-band--alt" id="industry-deliverables">
        <div className="container">
          <div className="ind-grid-header">
            <span className="svc-eyebrow-dark">Core Deliverables</span>
            <h2 className="svc-h2-dark">What We Build for {industry.shortTitle}</h2>
            <p className="svc-sub-dark">
              Production-ready platforms, integrations, and growth systems tailored to your sector.
            </p>
          </div>

          <div className="ind-bento-grid">
            {/* Tall Left Hero Bento Card (Deliverable #1) */}
            {industry.deliverables[0] && (
              <div className="ind-bento-tall">
                <div>
                  <span className="ind-bento-tall__pill">01 • Flagship Deliverable</span>
                  <h3 className="ind-bento-tall__title">{industry.deliverables[0].title}</h3>
                  <p className="ind-bento-tall__desc">{industry.deliverables[0].desc}</p>
                </div>

                <div className="ind-bento-tall__footer">
                  {industry.metrics?.[1] && (
                    <div className="ind-bento-tall__stat">
                      <b><OdometerNumber value={industry.metrics[1].value} /></b>
                      <span>{industry.metrics[1].label}</span>
                    </div>
                  )}
                  <button type="button" className="ind-bento-tall__btn" onClick={openModal}>
                    <span>Scope Your {industry.shortTitle} Build</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            )}

            {/* Top-Middle & Top-Right Floating Bento Cards (#2 & #3) */}
            {industry.deliverables.slice(1, 3).map((d, idx) => (
              <div key={d.title} className="ind-bento-card">
                <div className="ind-bento-card__top">
                  <span className="ind-feature-card__icon" aria-hidden="true">
                    <CheckCircle2 size={19} />
                  </span>
                  <span className="ind-bento-card__num">{String(idx + 2).padStart(2, '0')}</span>
                </div>
                <h3 className="ind-feature-card__title">{d.title}</h3>
                <p className="ind-feature-card__desc">{d.desc}</p>
              </div>
            ))}

            {/* Bottom Wide Bento Card (#4) */}
            {industry.deliverables[3] && (
              <div className="ind-bento-card ind-bento-card--wide">
                <div style={{ flex: 1 }}>
                  <div className="ind-bento-card__top" style={{ justifyContent: 'flex-start', gap: '12px', marginBottom: '8px' }}>
                    <span className="ind-bento-card__num">04</span>
                    <span className="ind-bento-chip">{industry.badge}</span>
                  </div>
                  <h3 className="ind-feature-card__title">{industry.deliverables[3].title}</h3>
                  <p className="ind-feature-card__desc" style={{ marginTop: '6px' }}>
                    {industry.deliverables[3].desc}
                  </p>
                </div>

                <div className="ind-bento-card__chips" style={{ maxWidth: '260px' }}>
                  {industry.techStack.slice(0, 4).map((t) => (
                    <span key={t} className="ind-bento-chip">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Tech Stack & Recommended Services */}
      <section className="ind-band">
        <div className="container">
          <div className="ind-stack-grid">
            <div className="ind-panel">
              <span className="svc-eyebrow-dark">Architecture &amp; Platforms</span>
              <h2 className="svc-h2-dark" style={{ fontSize: '1.55rem' }}>
                Recommended Technology Stack
              </h2>
              <p className="svc-sub-dark" style={{ fontSize: '0.92rem' }}>
                Battle-tested frameworks, APIs, and cloud infrastructure selected for {industry.shortTitle.toLowerCase()} reliability.
              </p>

              <div className="ind-tech-pills">
                {industry.techStack.map((tech) => (
                  <span key={tech} className="ind-tech-pill">
                    <span className="ind-tech-dot" />
                    <span>{tech}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="ind-panel">
              <span className="svc-eyebrow-dark">Explore Capabilities</span>
              <h2 className="svc-h2-dark" style={{ fontSize: '1.55rem' }}>
                Related BER Services
              </h2>
              <div className="ind-rel-list">
                {industry.relatedServices.map((rel) => (
                  <Link key={rel.to} to={rel.to} className="ind-rel-link">
                    <span>{rel.title}</span>
                    <ArrowRight size={16} />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Industry FAQs */}
      <section className="ind-band ind-band--alt">
        <div className="container">
          <div className="ind-grid-header ind-faq-header">
            <span className="svc-eyebrow-dark">Frequently Asked Questions</span>
            <h2 className="svc-h2-dark">{industry.shortTitle} Solutions FAQ</h2>
          </div>

          <div className="ind-faq-list">
            {industry.faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q} className="ind-faq-item">
                  <button
                    type="button"
                    className="ind-faq-q"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      size={18}
                      style={{
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s ease',
                        color: '#1A7FA4',
                        flexShrink: 0,
                      }}
                    />
                  </button>
                  {isOpen && <div className="ind-faq-a">{faq.a}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Explore Other Industries */}
      <section className="ind-band">
        <div className="container">
          <div className="ind-grid-header">
            <span className="svc-eyebrow-dark">More Verticals</span>
            <h2 className="svc-h2-dark">Explore Other Industries We Serve</h2>
          </div>

          <div className="ind-grid">
            {otherIndustries.map((item) => (
              <Link
                key={item.slug}
                to={`/industries/${item.slug}`}
                className="ind-card"
              >
                <div className="ind-card__media">
                  <img src={item.image} alt={item.title} loading="lazy" />
                  <span className="ind-card__badge">{item.badge}</span>
                </div>
                <div className="ind-card__body">
                  <h3 className="ind-card__title">{item.title}</h3>
                  <p className="ind-card__desc">{item.tagline}</p>
                  <span className="ind-card__cta">
                    <span>Explore {item.shortTitle}</span>
                    <ArrowRight size={15} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <ServiceCTA
        title={`Ready to scale your ${industry.shortTitle} platform?`}
        subtitle="Book a free 30-minute architecture & growth consultation with our senior engineering team."
      />
    </div>
  );
}

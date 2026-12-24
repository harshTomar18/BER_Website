import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2 } from 'lucide-react';
import ServiceBreadcrumb from '../components/services/ServiceBreadcrumb';
import OdometerNumber from '../components/OdometerNumber';
import ServiceCTA from '../components/services/ServiceCTA';
import { INDUSTRIES_DATA } from '../data/industriesData';
import { useConsult } from '../context/ConsultContext';
import '../components/services/ServicesArchitecture.css';
import './Industries.css';

export default function Industries() {
  const { openModal } = useConsult();

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Industries We Serve — Domain Software, Web & Growth | BER Services';
  }, []);

  return (
    <div className="ind-page">
      <section className="svc-hero">
        <div className="container">
          <ServiceBreadcrumb items={[{ label: 'Industries' }]} />

          <div className="svc-hero__grid">
            <div>
              <div className="svc-hero__eyebrow">
                <Building2 size={14} />
                <span>Industry-Specific Engineering</span>
              </div>
              <h1 className="svc-hero__title">
                Digital Systems Engineered for Your Industry
              </h1>
              <p className="svc-hero__sub">
                From HIPAA-conscious Healthcare &amp; RCM platforms to FinTech portals, EdTech LMS, Automotive ERPs, Real Estate lead engines, Legal SEO, and D2C eCommerce—explore how we build for your sector.
              </p>
              <div className="svc-hero__actions">
                <button type="button" className="svc-btn-primary" onClick={openModal}>
                  <span>Request Industry Consultation</span>
                  <ArrowRight size={17} />
                </button>
                <a href="#industries-directory" className="svc-btn-outline">
                  <span>Explore {INDUSTRIES_DATA.length} Industries</span>
                </a>
              </div>

              <div className="svc-hero__metrics">
                <div>
                  <div className="svc-hero__metric-val"><OdometerNumber value={INDUSTRIES_DATA.length} immediate /></div>
                  <div className="svc-hero__metric-lbl">Verticals Served</div>
                </div>
                <div>
                  <div className="svc-hero__metric-val"><OdometerNumber value="500+" immediate /></div>
                  <div className="svc-hero__metric-lbl">Projects Delivered</div>
                </div>
                <div>
                  <div className="svc-hero__metric-val"><OdometerNumber value="99.98%" immediate /></div>
                  <div className="svc-hero__metric-lbl">Platform Uptime</div>
                </div>
              </div>
            </div>

            <div className="svc-hero__visual">
              <img
                src="/images/services/services-hero-workspace.jpg"
                alt="BER Services industry software and digital transformation"
                loading="eager"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="ind-grid-section" id="industries-directory">
        <div className="container">
          <div className="ind-grid-header">
            <span className="svc-eyebrow-dark">Sector Expertise</span>
            <h2 className="svc-h2-dark">Explore All {INDUSTRIES_DATA.length} Industry Solutions</h2>
            <p className="svc-sub-dark">
              Select an industry below to review domain challenges, core deliverables, recommended tech stacks, and tailored FAQs.
            </p>
          </div>

          <div className="ind-grid">
            {INDUSTRIES_DATA.map((ind, idx) => (
              <Link
                key={ind.slug}
                to={`/industries/${ind.slug}`}
                className="ind-card"
              >
                <div className="ind-card__media">
                  <img src={ind.image} alt={ind.title} loading="lazy" />
                  <span className="ind-card__badge">{ind.badge}</span>
                  <span className="ind-card__num">{String(idx + 1).padStart(2, '0')}</span>
                </div>

                <div className="ind-card__body">
                  <h3 className="ind-card__title">{ind.title}</h3>
                  <p className="ind-card__desc">{ind.tagline}</p>

                  <div className="ind-card__tags">
                    {ind.techStack.slice(0, 3).map((t) => (
                      <span key={t} className="ind-card__tag">
                        {t}
                      </span>
                    ))}
                  </div>

                  <span className="ind-card__cta">
                    <span>Explore {ind.shortTitle} Solutions</span>
                    <ArrowRight size={15} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <ServiceCTA
        title="Need a solution tailored to your industry compliance & workflows?"
        subtitle="Speak directly with our senior architects for a custom roadmap, timeline, and transparent project estimate."
      />
    </div>
  );
}

import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import ServiceBreadcrumb from './ServiceBreadcrumb';
import OdometerNumber from '../OdometerNumber';
import { useConsult } from '../../context/ConsultContext';
import './ServicesArchitecture.css';

export default function ServicesHero({ totalCategories = 7, totalSubServices = 36 }) {
  const { openModal } = useConsult();

  return (
    <section className="svc-hero">
      <div className="container">
        <ServiceBreadcrumb items={[{ label: 'Services' }]} />

        <div className="svc-hero__grid">
          <div>
            <div className="svc-hero__eyebrow">
              <Sparkles size={14} />
              <span>Full-Stack Digital Transformation</span>
            </div>
            <h1 className="svc-hero__title">
              Engineering Digital Solutions Built for Measurable Growth
            </h1>
            <p className="svc-hero__sub">
              Explore our complete 3-level service ecosystem—from custom web platforms and eCommerce storefronts to mobile apps, enterprise software, performance marketing, branding, and AI automation.
            </p>
            <div className="svc-hero__actions">
              <button type="button" className="svc-btn-primary" onClick={openModal}>
                <span>Request a Free Consultation</span>
                <ArrowRight size={17} />
              </button>
              <a href="#all-service-categories" className="svc-btn-outline">
                <span>Browse All {totalCategories} Categories</span>
              </a>
            </div>

            <div className="svc-hero__metrics">
              <div>
                <div className="svc-hero__metric-val"><OdometerNumber value={totalCategories} immediate /></div>
                <div className="svc-hero__metric-lbl">Core Practices</div>
              </div>
              <div>
                <div className="svc-hero__metric-val"><OdometerNumber value={totalSubServices} immediate /></div>
                <div className="svc-hero__metric-lbl">Specialized Solutions</div>
              </div>
              <div>
                <div className="svc-hero__metric-val"><OdometerNumber value="500+" immediate /></div>
                <div className="svc-hero__metric-lbl">Projects Delivered</div>
              </div>
            </div>
          </div>

          <div className="svc-hero__visual">
            <img
              src="/images/services/services-hero-workspace.jpg"
              alt="BER Services full-stack digital engineering workspace"
              loading="eager"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

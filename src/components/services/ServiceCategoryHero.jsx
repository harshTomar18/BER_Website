import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import ServiceBreadcrumb from './ServiceBreadcrumb';
import { useConsult } from '../../context/ConsultContext';
import { resolveMainServiceImage } from '../../utils/serviceImageMap';
import './ServicesArchitecture.css';

export default function ServiceCategoryHero({ service }) {
  const { openModal } = useConsult();
  const imgSrc = resolveMainServiceImage(service);

  return (
    <section className="svc-hero">
      <div className="container">
        <ServiceBreadcrumb
          items={[
            { label: 'Services', to: '/services' },
            { label: service.title },
          ]}
        />

        <div className="svc-hero__grid">
          <div>
            {service.badge && (
              <div className="svc-hero__eyebrow">
                <Sparkles size={14} />
                <span>{service.badge}</span>
              </div>
            )}
            <h1 className="svc-hero__title">{service.title}</h1>
            <p className="svc-hero__sub">
              {service.tagline || service.short}
            </p>
            <div className="svc-hero__actions">
              <button type="button" className="svc-btn-primary" onClick={openModal}>
                <span>Get Free Consultation</span>
                <ArrowRight size={17} />
              </button>
              <a href="#sub-services-grid" className="svc-btn-outline">
                <span>Explore Specialized Services</span>
              </a>
            </div>
          </div>

          <div className="svc-hero__visual">
            <img
              src={imgSrc}
              alt={`${service.title} visual showcase`}
              loading="eager"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

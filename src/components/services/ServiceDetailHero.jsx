import React from 'react';
import { ArrowRight, Zap } from 'lucide-react';
import ServiceBreadcrumb from './ServiceBreadcrumb';
import { useConsult } from '../../context/ConsultContext';
import { resolveSubServiceImage } from '../../utils/serviceImageMap';
import './ServicesArchitecture.css';

export default function ServiceDetailHero({ service, parentService }) {
  const { openModal } = useConsult();
  const imgSrc = resolveSubServiceImage(service, service.parentSlug || parentService?.slug);

  const crumbs = parentService
    ? [
        { label: 'Services', to: '/services' },
        { label: parentService.title, to: `/services/${parentService.slug}` },
        { label: service.title },
      ]
    : [
        { label: 'Services', to: '/services' },
        { label: service.title },
      ];

  return (
    <section className="svc-hero">
      <div className="container">
        <ServiceBreadcrumb items={crumbs} />

        <div className="svc-hero__grid">
          <div>
            {service.badge && (
              <div className="svc-hero__eyebrow">
                <Zap size={14} />
                <span>{service.badge}</span>
              </div>
            )}
            <h1 className="svc-hero__title">{service.title}</h1>
            <p className="svc-hero__sub">
              {service.tagline || service.short}
            </p>
            <div className="svc-hero__actions">
              <button type="button" className="svc-btn-primary" onClick={openModal}>
                <span>Request a Quote</span>
                <ArrowRight size={17} />
              </button>
              {parentService && (
                <a href="#included-deliverables" className="svc-btn-outline">
                  <span>What’s Included</span>
                </a>
              )}
            </div>
          </div>

          <div className="svc-hero__visual">
            <img
              src={imgSrc}
              alt={`${service.title} — BER Services`}
              loading="eager"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

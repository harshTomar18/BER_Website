import React, { useState, useEffect } from 'react';
import ServicesHero from '../components/services/ServicesHero';
import ServicesBentoShowcase from '../components/services/ServicesBentoShowcase';
import MainServiceCard from '../components/services/MainServiceCard';
import ServiceProcess from '../components/services/ServiceProcess';
import ServiceCTA from '../components/services/ServiceCTA';
import FaqSection from '../sections/FaqSection';
import { serviceApi } from '../api';
import '../components/services/ServicesArchitecture.css';

const AGENCY_PROCESS = [
  {
    step: '01',
    title: 'Discovery & Technical Scoping',
    desc: 'We align on business goals, target users, SEO/ad objectives, and architectural constraints with a clear milestone plan.',
  },
  {
    step: '02',
    title: 'UX Architecture & Prototyping',
    desc: 'Our designers craft clean, conversion-focused wireframes and interactive Figma prototypes before coding.',
  },
  {
    step: '03',
    title: 'Agile Engineering & QA',
    desc: 'Dedicated engineers ship weekly staging builds with automated security, speed, and cross-device testing.',
  },
  {
    step: '04',
    title: 'Launch, Telemetry & Growth',
    desc: 'Zero-downtime deployment with GA4/GTM attribution, Core Web Vitals verification, and ongoing SLA support.',
  },
];

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    window.scrollTo(0, 0);

    serviceApi
      .getPublicServices()
      .then((res) => {
        if (isMounted && res?.success && Array.isArray(res?.data?.services)) {
          setServices(res.data.services);
        }
      })
      .catch((err) => {
        console.error('Failed to load services:', err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const totalSubServices = services.reduce(
    (sum, s) => sum + (Array.isArray(s.subServices) ? s.subServices.length : 0),
    0
  );

  return (
    <>
      <ServicesHero
        totalCategories={services.length || 7}
        totalSubServices={totalSubServices || 36}
      />

      <ServicesBentoShowcase services={services} />

      {/* Level 1: All 7 Main Service Categories */}
      <section className="svc-l1-section" id="all-service-categories">
        <div className="container">
          <div className="svc-l1-header">
            <span className="svc-eyebrow-dark">Level 1 — Core Capabilities</span>
            <h2 className="svc-h2-dark">Explore Our 7 Digital Practice Areas</h2>
            <p className="svc-sub-dark">
              Select any practice area below to inspect its capabilities, technology stack, and specialized sub-services.
            </p>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
              Loading service categories...
            </div>
          ) : (
            <div className="svc-l1-grid">
              {services.map((service, index) => (
                <MainServiceCard
                  key={service._id || service.slug}
                  service={service}
                  index={index}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <ServiceProcess
        header={{
          eyebrow: 'How We Deliver',
          title: 'Built Like an International Engineering Partner',
          subtitle: 'Predictable two-week sprints, transparent milestones, and measurable commercial outcomes.',
        }}
        process={AGENCY_PROCESS}
      />

      <FaqSection page="services" title="Frequently Asked Questions About Our Services" />

      <ServiceCTA
        title="Not sure which solution fits your roadmap?"
        desc="Book a free 30-minute scoping call with our solutions architect and get a clear recommendation."
        buttonText="Request a Free Consultation"
      />
    </>
  );
}

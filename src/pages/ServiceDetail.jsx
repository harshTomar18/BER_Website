import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ShieldCheck,
  Clock,
  Lock,
  Award,
  Building2,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import ServiceCategoryHero from '../components/services/ServiceCategoryHero';
import ServiceDetailHero from '../components/services/ServiceDetailHero';
import SubServicesBentoShowcase from '../components/services/SubServicesBentoShowcase';
import ServiceBenefits from '../components/services/ServiceBenefits';
import ServiceProcess from '../components/services/ServiceProcess';
import RelatedServices from '../components/services/RelatedServices';
import ServiceFAQ from '../components/services/ServiceFAQ';
import ServiceCTA from '../components/services/ServiceCTA';
import PinnedImageSwap from '../components/PinnedImageSwap';
import PinnedScrollScrub from '../components/PinnedScrollScrub';
import FaqSection from '../sections/FaqSection';
import { serviceApi } from '../api';
import NotFound from './NotFound';
import '../components/services/ServicesArchitecture.css';
import './ServiceDetail.css';

const DEFAULT_INDUSTRIES = [
  'SaaS & B2B Technology',
  'D2C & Retail eCommerce',
  'Healthcare & Clinics',
  'FinTech & Financial Services',
  'Education & EdTech',
  'Real Estate & PropTech',
  'Logistics & Supply Chain',
  'FMCG & Manufacturing',
];

export default function ServiceDetail() {
  const { slug, subSlug } = useParams();

  const [service, setService] = useState(null);
  const [parentService, setParentService] = useState(null);
  const [siblingSubServices, setSiblingSubServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const activeSlug = subSlug || slug;

  const formatSlugTitle = (rawSlug = '') =>
    rawSlug
      .split('-')
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');

  useEffect(() => {
    let isMounted = true;
    window.scrollTo(0, 0);

    const loadData = async () => {
      setLoading(true);
      setNotFound(false);
      setParentService(null);
      setSiblingSubServices([]);
      try {
        const res = subSlug
          ? await serviceApi.getPublicSubServiceBySlug(slug, subSlug)
          : await serviceApi.getPublicServiceBySlug(slug);

        if (!isMounted) return;

        if (res?.success && res?.data?.service) {
          setService(res.data.service);
          setParentService(res.data.parentService || null);
          setSiblingSubServices(
            Array.isArray(res.data.siblingSubServices) ? res.data.siblingSubServices : []
          );
        } else {
          setNotFound(true);
        }
      } catch (err) {
        console.error('Failed to load service detail:', err);
        if (isMounted) setNotFound(true);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadData();
    return () => {
      isMounted = false;
    };
  }, [slug, subSlug]);

  // Dynamic SEO Metadata, Canonical URL, Open Graph, Twitter Card & JSON-LD (Service + BreadcrumbList + FAQPage)
  useEffect(() => {
    const titleText =
      service?.metaTitle ||
      service?.title ||
      formatSlugTitle(activeSlug) ||
      'Digital Engineering Services';
    const fullTitle = service?.metaTitle ? service.metaTitle : `${titleText} | BER Services`;
    const descText =
      service?.metaDescription ||
      service?.tagline ||
      service?.short ||
      (Array.isArray(service?.overview) ? service.overview[0] : '') ||
      `Explore ${titleText} at BER Services — enterprise engineering, scalable architecture, and SEO-ready digital solutions.`;
    const keywordsText = Array.isArray(service?.keywords) ? service.keywords.join(', ') : '';

    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://thebermedia.com';
    const canonicalPath = subSlug
      ? `/services/${slug}/${subSlug}`
      : `/services/${service?.slug || slug}`;
    const canonicalUrl = `${origin}${canonicalPath}`;

    document.title = fullTitle;

    const setMeta = (attrName, attrVal, content) => {
      if (!content) return;
      let el = document.querySelector(`meta[${attrName}="${attrVal}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, attrVal);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setMeta('name', 'description', descText.slice(0, 160));
    if (keywordsText) setMeta('name', 'keywords', keywordsText);
    setMeta('name', 'robots', notFound ? 'noindex, nofollow' : 'index, follow');
    setMeta('property', 'og:title', fullTitle);
    setMeta('property', 'og:description', descText.slice(0, 160));
    setMeta('property', 'og:url', canonicalUrl);
    setMeta('property', 'og:type', 'website');
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', fullTitle);
    setMeta('name', 'twitter:description', descText.slice(0, 160));

    let canonicalEl = document.querySelector('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute('href', canonicalUrl);

    if (service) {
      const schemaId = 'ber-service-jsonld';
      let scriptEl = document.getElementById(schemaId);
      if (!scriptEl) {
        scriptEl = document.createElement('script');
        scriptEl.id = schemaId;
        scriptEl.type = 'application/ld+json';
        document.head.appendChild(scriptEl);
      }

      const breadcrumbItems = [
        { '@type': 'ListItem', position: 1, name: 'Home', item: origin },
        { '@type': 'ListItem', position: 2, name: 'Services', item: `${origin}/services` },
      ];
      if ((subSlug || service.isSubService) && parentService) {
        breadcrumbItems.push({
          '@type': 'ListItem',
          position: 3,
          name: parentService.title,
          item: `${origin}/services/${parentService.slug}`,
        });
        breadcrumbItems.push({
          '@type': 'ListItem',
          position: 4,
          name: service.title,
          item: canonicalUrl,
        });
      } else {
        breadcrumbItems.push({
          '@type': 'ListItem',
          position: 3,
          name: service.title,
          item: canonicalUrl,
        });
      }

      const graph = [
        {
          '@type': 'Service',
          name: service.title,
          description: descText,
          url: canonicalUrl,
          provider: {
            '@type': 'Organization',
            name: 'BER Services Pvt. Ltd.',
            url: 'https://thebermedia.com',
          },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: breadcrumbItems,
        },
      ];

      if (Array.isArray(service.faqs) && service.faqs.length > 0) {
        graph.push({
          '@type': 'FAQPage',
          mainEntity: service.faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        });
      }

      scriptEl.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
    }

    return () => {
      const existingSchema = document.getElementById('ber-service-jsonld');
      if (existingSchema) existingSchema.remove();
    };
  }, [service, parentService, slug, subSlug, activeSlug, notFound]);

  if (loading) {
    return (
      <section className="svc-hero">
        <div className="container" style={{ textAlign: 'center', padding: '60px 20px' }}>
          <h1 className="svc-hero__title">{formatSlugTitle(activeSlug)}</h1>
          <p className="svc-hero__sub" style={{ margin: '0 auto' }}>
            Loading service specifications...
          </p>
        </div>
      </section>
    );
  }

  if (notFound || !service) {
    return <NotFound />;
  }

  const s = service;
  const isSub = Boolean(subSlug || s.isSubService);
  const subServicesList = Array.isArray(s.subServices) ? s.subServices : [];
  const relatedList = isSub
    ? siblingSubServices.filter((item) => item.slug !== s.slug).slice(0, 3)
    : [];

  const getGuaranteeIcon = (iconName) => {
    switch (iconName) {
      case 'Clock':
        return <Clock size={26} className="sd-guarantee-icon" />;
      case 'Lock':
        return <Lock size={26} className="sd-guarantee-icon" />;
      case 'Award':
        return <Award size={26} className="sd-guarantee-icon" />;
      default:
        return <ShieldCheck size={26} className="sd-guarantee-icon" />;
    }
  };

  return (
    <div className="sd-page-root" key={activeSlug}>
      {/* LEVEL 2 vs LEVEL 3 HERO */}
      {isSub ? (
        <ServiceDetailHero service={s} parentService={parentService} />
      ) : (
        <ServiceCategoryHero service={s} />
      )}

      {/* INTRODUCTION / OVERVIEW & TECHNOLOGIES */}
      <section className="svc-band">
        <div className="container">
          <div className="sd-intro-content" style={{ maxWidth: '100%' }}>
            <span className="svc-eyebrow-dark">
              {isSub ? 'Service Overview & Value' : 'Category Overview & Value Proposition'}
            </span>
            <h2 className="svc-h2-dark">
              {isSub ? `Why ${s.title}` : `Enterprise ${s.title} Built for Scale`}
            </h2>

            <div className="sd-text-block" style={{ marginTop: 14 }}>
              {Array.isArray(s.overview) && s.overview.length > 0 ? (
                s.overview.map((paragraph, idx) => (
                  <p key={idx} className="sd-desc">
                    {paragraph}
                  </p>
                ))
              ) : s.long ? (
                <p className="sd-desc">{s.long}</p>
              ) : null}
            </div>

            {Array.isArray(s.techStack) && s.techStack.length > 0 && (
              <div className="sd-tech-section" style={{ marginTop: 28, marginBottom: 0 }}>
                <span className="svc-eyebrow-dark">
                  {s.techStackHeader?.eyebrow || 'Technologies, Tools & Platforms'}
                </span>
                {s.techStackHeader?.title && (
                  <h3 className="svc-h2-dark" style={{ fontSize: '1.35rem', marginTop: 6, marginBottom: 6 }}>
                    {s.techStackHeader.title}
                  </h3>
                )}
                {s.techStackHeader?.subtitle && (
                  <p className="sd-desc" style={{ marginBottom: 14 }}>
                    {s.techStackHeader.subtitle}
                  </p>
                )}
                <div className="sd-techs-grid" style={{ marginTop: 12 }}>
                  {s.techStack.map((tech, idx) => (
                    <div key={idx} className="sd-tech-card">
                      <span
                        className="sd-tech-card-dot"
                        style={{ backgroundColor: tech.color || '#1A7FA4' }}
                      />
                      <span className="sd-tech-card-name">{tech.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* LEVEL 2: ALL SUB-SERVICES AS BENTO SHOWCASE */}
      {!isSub && subServicesList.length > 0 && (
        <SubServicesBentoShowcase
          subServices={subServicesList}
          parentSlug={s.slug}
          categoryTitle={s.title}
        />
      )}

      {/* LEVEL 3: BUSINESS PROBLEMS WE SOLVE & WHAT IS INCLUDED */}
      {isSub && Array.isArray(s.capabilities) && s.capabilities.length > 0 && (
        <section className="svc-band svc-band--alt">
          <div className="container">
            <div className="svc-l1-header">
              <span className="svc-eyebrow-dark">Business Problems We Solve</span>
              <h2 className="svc-h2-dark">Key Capabilities & Challenges Addressed</h2>
            </div>

            <div className="svc-benefits-grid">
              {s.capabilities.map((cap, idx) => (
                <div key={idx} className="svc-guarantee-card sd-guarantee-card" style={{ textAlign: 'left' }}>
                  <AlertTriangle size={22} style={{ color: '#1A7FA4', marginBottom: 10 }} />
                  <h3 className="sd-guarantee-title">{cap.title}</h3>
                  <p className="sd-guarantee-desc">{cap.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* INTERACTIVE ARCHITECTURE SHOWCASE (Admin Tab 3) */}
      {s.architectureShowcase?.items?.length > 0 && (
        <PinnedScrollScrub
          key={`pss-${activeSlug}`}
          showcase={s.architectureShowcase}
          serviceTitle={s.title}
        />
      )}

      {/* WHAT IS INCLUDED (KEY DELIVERABLES) */}
      {s.keyDeliverables?.items?.length > 0 && (
        <section className="svc-band" id="included-deliverables">
          <div className="container">
            <div className="svc-l1-header">
              <span className="svc-eyebrow-dark">
                {s.keyDeliverables.eyebrow || 'What Is Included'}
              </span>
              <h2 className="svc-h2-dark">
                {s.keyDeliverables.title || 'Core Deliverables & Architecture'}
              </h2>
              {s.keyDeliverables.subtitle && (
                <p className="svc-sub-dark">{s.keyDeliverables.subtitle}</p>
              )}
            </div>

            <PinnedImageSwap
              key={`pis-${activeSlug}`}
              deliverablesData={s.keyDeliverables}
            />
          </div>
        </section>
      )}

      {/* MEASURABLE OUTCOMES / BENEFITS */}
      <ServiceBenefits header={s.benefitsHeader} benefits={s.benefits} />

      {/* DEVELOPMENT / WORK PROCESS */}
      <ServiceProcess header={s.processHeader} process={s.process} />

      {/* LEVEL 2: INDUSTRIES WE SERVE */}
      {!isSub && (
        <section className="svc-band svc-band--alt">
          <div className="container">
            <div className="svc-l1-header">
              <span className="svc-eyebrow-dark">Domain Experience</span>
              <h2 className="svc-h2-dark">Industries We Serve</h2>
              <p className="svc-sub-dark">
                Battle-tested engineering and digital growth across regulated and high-velocity sectors.
              </p>
            </div>

            <div className="svc-industries-grid">
              {(Array.isArray(s.industries) && s.industries.length > 0 ? s.industries : DEFAULT_INDUSTRIES).map((ind) => (
                <div key={ind} className="svc-industry-pill">
                  <Building2 size={18} />
                  <span>{ind}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* LEVEL 3: RELEVANT USE CASES */}
      {isSub && Array.isArray(s.useCases) && s.useCases.length > 0 && (
        <section className="svc-band svc-band--alt">
          <div className="container">
            <div className="svc-l1-header">
              <span className="svc-eyebrow-dark">Real-World Applications</span>
              <h2 className="svc-h2-dark">Relevant Use Cases</h2>
            </div>

            <div className="svc-benefits-grid">
              {s.useCases.map((uc, idx) => (
                <div key={idx} className="sd-guarantee-card" style={{ textAlign: 'left' }}>
                  <Sparkles size={20} style={{ color: '#1A7FA4', marginBottom: 10 }} />
                  <h3 className="sd-guarantee-title">{uc.title}</h3>
                  <p className="sd-guarantee-desc">{uc.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* WHY CHOOSE OUR SERVICES (GUARANTEES) */}
      {Array.isArray(s.guarantees) && s.guarantees.length > 0 && (
        <section className="svc-band">
          <div className="container">
            <div className="svc-l1-header">
              <span className="svc-eyebrow-dark">Why Choose BER Services</span>
              <h2 className="svc-h2-dark">Enterprise Standards on Every Engagement</h2>
            </div>

            <div className="sd-guarantees-grid">
              {s.guarantees.map((g, idx) => (
                <div key={idx} className="sd-guarantee-card">
                  {getGuaranteeIcon(g.icon)}
                  <h3 className="sd-guarantee-title">{g.title}</h3>
                  <p className="sd-guarantee-desc">{g.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* LEVEL 3: RELATED SUB-SERVICES */}
      {isSub && relatedList.length > 0 && (
        <RelatedServices
          title={`More ${parentService?.title || ''} Solutions`}
          items={relatedList}
          parentSlug={parentService?.slug || s.parentSlug}
        />
      )}

      {/* FAQS (Sub-service specific or category FAQs) */}
      {Array.isArray(s.faqs) && s.faqs.length > 0 ? (
        <ServiceFAQ faqs={s.faqs} title={`FAQs About ${s.title}`} />
      ) : (
        <FaqSection page="services" title={`Frequently Asked Questions`} />
      )}

      {/* STRONG CTA SECTION */}
      <ServiceCTA
        title={s.finalCta?.title}
        desc={s.finalCta?.desc}
        buttonText={s.finalCta?.buttonText || 'Request a Quote'}
      />
    </div>
  );
}

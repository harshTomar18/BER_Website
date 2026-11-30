import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  HelpCircle,
  ChevronDown,
  Sparkles,
  ArrowRight,
  MessageSquare,
  Search,
  CheckCircle2,
  X
} from 'lucide-react';
import { faqApi } from '../api';
import { faqs as defaultStaticFaqs } from '../config/siteConfig';
import { useConsult } from '../context/ConsultContext';
import './FaqSection.css';

const PAGE_FALLBACK_FAQS = {
  home: [
    {
      q: 'What digital solutions and engineering services does BER Services provide?',
      a: 'We provide comprehensive end-to-end digital solutions, including bespoke website development, high-performance eCommerce platforms, cross-platform mobile apps (iOS & Android), custom CRM/ERP architectures, AI workflow automation, and search engine optimization (SEO).',
      category: 'General',
    },
    {
      q: 'How long does a typical digital or web project take from kickoff to launch?',
      a: 'A standard corporate or brand website typically takes 2–4 weeks from UX blueprinting to deployment. Larger bespoke web applications, enterprise portals, or multi-vendor eCommerce platforms generally range between 6–12 weeks, governed by an agile milestone schedule.',
      category: 'Process & Timelines',
    },
    {
      q: 'Do you provide dedicated maintenance, SLA security & technical support after launch?',
      a: 'Yes, absolutely. We offer 24/7 proactive maintenance, speed optimization, regular security patching, SSL management, automated cloud backups, and dedicated monthly retainers to ensure your system operates without downtime.',
      category: 'Support & SLA',
    },
    {
      q: 'Will my website and application be fully responsive and SEO-ready from day one?',
      a: 'Yes. Every platform engineered at BER Services is mobile-first, passes Core Web Vitals with 90+ Lighthouse benchmark scores, includes semantic HTML5 structure, schema structured data, OpenGraph tags, and canonical SEO configurations.',
      category: 'Technical & SEO',
    },
  ],
  about: [
    {
      q: 'Where is BER Services headquartered and who leads the engineering teams?',
      a: 'BER Services is headquartered at 6th Floor, Cloud 9 Towers, Sector-1, Vaishali, Ghaziabad (Delhi NCR). Our engineering organization is directed by senior full-stack architects with extensive enterprise shipping experience across global markets.',
      category: 'About BER',
    },
    {
      q: "What is BER Services' core engineering philosophy and quality benchmark?",
      a: 'We architect systems for high availability, zero bloat, sub-second latency, and measurable business ROI. Every release goes through automated regression suites, Core Web Vitals benchmarks, and OWASP security audits.',
      category: 'Philosophy',
    },
    {
      q: 'What scale of clients and enterprises do you partner with?',
      a: 'We partner with venture-backed high-growth startups, mid-market enterprises, and established global brands seeking modern digital infrastructure, resilient cloud systems, and reliable delivery velocity.',
      category: 'Partnerships',
    },
    {
      q: 'Are all development, design, and DevOps capabilities handled in-house?',
      a: 'Yes, 100%. All UI/UX designers, frontend engineers, backend architects, and cloud infrastructure specialists are dedicated in-house team members, ensuring uncompromised code quality and strict NDA compliance.',
      category: 'Team & Operations',
    },
  ],
  services: [
    {
      q: 'Which modern technology stacks and cloud frameworks do you build with?',
      a: 'We specialize in React, Next.js, Node.js, Python, PostgreSQL, MongoDB, AWS, Flutter, Tailwind CSS, Redis, and modern headless CMS platforms, choosing the optimal stack for scalability, security, and speed.',
      category: 'Technology',
    },
    {
      q: 'Do you develop cross-platform mobile apps for both iOS and Android?',
      a: 'Yes. We engineer high-performance cross-platform applications using Flutter and React Native, as well as native iOS/Android applications with offline sync, biometrics, and push notification infrastructure.',
      category: 'Mobile Apps',
    },
    {
      q: 'Can you integrate custom AI workflow automations and LLM solutions into our systems?',
      a: 'Yes. We architect proprietary RAG chatbots, automated data processing pipelines, predictive business logic, and custom OpenAI, Anthropic, or Gemini API integrations to streamline enterprise workflows.',
      category: 'AI & Automation',
    },
    {
      q: 'How do you handle custom enterprise integrations with existing ERPs or CRMs?',
      a: 'We build secure RESTful and GraphQL middleware bridging Salesforce, SAP, HubSpot, Zoho, or proprietary internal databases with modern frontends, ensuring atomic transactions and zero data loss.',
      category: 'Integrations',
    },
  ],
  portfolio: [
    {
      q: 'Are all projects showcased in your portfolio custom built from scratch?',
      a: 'Yes. Every case study and portfolio platform is custom engineered to solve specific operational challenges, brand aesthetics, and business conversion goals for each enterprise client.',
      category: 'Custom Engineering',
    },
    {
      q: 'Can you provide references, live demos, or client case studies upon request?',
      a: 'Certainly. We can arrange live walkthroughs of production platforms and provide references from enterprise stakeholders upon mutual NDA execution and request.',
      category: 'Case Studies',
    },
    {
      q: 'How do you guarantee code security, compliance, and IP ownership transfer?',
      a: 'Upon final milestone settlement, 100% intellectual property (IP), source code repositories, and cloud deployment rights are transferred directly to your organization with full documentation.',
      category: 'IP & Security',
    },
    {
      q: 'What measurable commercial ROI and performance benchmarks do your clients achieve?',
      a: 'Our clients consistently see an average of 3.4x conversion uplift, 90+ Lighthouse performance scores, sub-second page loads, and 99.98% platform reliability under peak traffic.',
      category: 'Impact & ROI',
    },
  ],
  news: [
    {
      q: 'What topics and industry trends are covered in BER Knowledge & Insights?',
      a: 'We publish in-depth technical articles covering modern web architecture, headless commerce, Core Web Vitals optimization, AI engineering, and scalable cloud infrastructure.',
      category: 'Content Scope',
    },
    {
      q: 'How frequently does your engineering team publish technical case studies?',
      a: 'Our technical team and solutions architects publish new case studies, benchmark teardowns, and technology insights on a regular bi-weekly cadence.',
      category: 'Publication',
    },
    {
      q: 'Can external technology leaders contribute guest perspectives or interviews?',
      a: 'Yes. We welcome technical contributions from technology leaders and engineering directors. You can submit editorial inquiries through our contact desk.',
      category: 'Contributions',
    },
  ],
  contact: [
    {
      q: 'What is your typical response time when we submit an inquiry?',
      a: 'Our engineering solutions team reviews all inquiries and responds with initial technical insights within 2 to 4 business hours.',
      category: 'Response Time',
    },
    {
      q: 'Is the initial discovery consultation and architecture blueprint free of cost?',
      a: 'Yes, 100% complimentary. We provide a 30-minute discovery call and preliminary technical recommendations without any financial obligation.',
      category: 'Discovery',
    },
    {
      q: 'Do you sign a mutual Non-Disclosure Agreement (NDA) before discussing project details?',
      a: 'Yes. We routinely execute mutual NDAs prior to reviewing proprietary blueprints, data workflows, or strategic product roadmaps.',
      category: 'Confidentiality',
    },
    {
      q: 'Can we schedule an in-person discovery meeting at your Delhi NCR headquarters?',
      a: 'Absolutely. Our corporate office at Cloud 9 Towers, Vaishali, Ghaziabad is open for planned discovery sessions and technical roadmap workshops.',
      category: 'In-Person Meetings',
    },
  ],
  general: [
    {
      q: 'How does the engagement, consultation, and milestone billing process work?',
      a: 'We operate on transparent fixed-price or agile sprint milestones (e.g., 30% kickoff, 40% beta delivery, 30% launch) tied to verifiable deliverables upon agreement confirmation.',
      category: 'Billing & Pricing',
    },
    {
      q: 'Can you modernize or rebuild our existing platform without losing SEO rankings or customer data?',
      a: 'Yes. We specialize in zero-downtime platform migrations, ensuring all existing SEO rankings and customer databases are 100% preserved using 301 mappings and database replication.',
      category: 'Technical & SEO',
    },
    {
      q: 'Do you provide end-to-end cloud hosting setup, domain configuration, and SSL provisioning?',
      a: 'Yes. We configure production hosting on AWS, Vercel, Hostinger, or your private cloud, including Cloudflare DNS, CDN edge caching, and automated SSL renewals.',
      category: 'Support & SLA',
    },
  ],
};

export default function FaqSection({
  page = 'home',
  isLanding = false,
  limit,
  title,
  subtitle,
  badgeText,
  showCategories = true,
  showSearch = false,
  showContactCta = true,
  categoryFilter = null,
  className = '',
}) {
  const { openModal } = useConsult();
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openIndex, setOpenIndex] = useState(0); // first item open by default
  const [selectedCategory, setSelectedCategory] = useState(categoryFilter || 'ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Effective limit: on landing page, strictly 1
  const effectiveLimit = isLanding ? 1 : limit;

  // 1. Fetch dynamic FAQs from Backend API with fallback to page-specific static defaults
  useEffect(() => {
    let isMounted = true;

    const fetchFaqs = async () => {
      setLoading(true);
      try {
        const params = {};
        if (page && page.toLowerCase() !== 'all') {
          params.page = page.toLowerCase();
        }
        if (isLanding) {
          params.landing = true;
          params.limit = 1;
        } else if (effectiveLimit) {
          params.limit = effectiveLimit;
        }

        const res = await faqApi.getPublicFaqs(params);
        if (isMounted && res?.success && Array.isArray(res?.data?.faqs) && res.data.faqs.length > 0) {
          // Normalize API data
          const apiItems = res.data.faqs.map((f, i) => ({
            id: f._id || `faq-${i}`,
            question: f.question,
            answer: f.answer,
            category: f.category || 'General',
            page: f.page || page,
            isLandingFeatured: Boolean(f.isLandingFeatured),
            order: f.order ?? i,
          }));

          setFaqs(isLanding ? apiItems.slice(0, 1) : apiItems);
        } else if (isMounted) {
          // Fallback to page-specific static defaults
          const pageKey = (page || 'home').toLowerCase();
          const targetDefaults =
            pageKey === 'all'
              ? Object.values(PAGE_FALLBACK_FAQS).flat()
              : PAGE_FALLBACK_FAQS[pageKey] || PAGE_FALLBACK_FAQS.home || defaultStaticFaqs;

          const fallbackItems = targetDefaults.map((f, i) => ({
            id: `static-${pageKey}-${i}`,
            question: f.q || f.question,
            answer: f.a || f.answer,
            category: f.category || 'General',
            page: pageKey,
            isLandingFeatured: i === 0,
            order: i,
          }));

          setFaqs(isLanding ? fallbackItems.slice(0, 1) : fallbackItems);
        }
      } catch (err) {
        console.warn('Notice: Loading default FAQ dataset due to API unreachable:', err.message);
        if (isMounted) {
          const pageKey = (page || 'home').toLowerCase();
          const targetDefaults =
            pageKey === 'all'
              ? Object.values(PAGE_FALLBACK_FAQS).flat()
              : PAGE_FALLBACK_FAQS[pageKey] || PAGE_FALLBACK_FAQS.home || defaultStaticFaqs;

          const fallbackItems = targetDefaults.map((f, i) => ({
            id: `static-${pageKey}-${i}`,
            question: f.q || f.question,
            answer: f.a || f.answer,
            category: f.category || 'General',
            page: pageKey,
            isLandingFeatured: i === 0,
            order: i,
          }));
          setFaqs(isLanding ? fallbackItems.slice(0, 1) : fallbackItems);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    const timer = setTimeout(fetchFaqs, 400);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [page, isLanding, effectiveLimit]);

  // Extract unique categories
  const categories = useMemo(() => {
    if (isLanding) return [];
    const set = new Set();
    faqs.forEach((item) => {
      if (item.category) set.add(item.category);
    });
    return ['ALL', ...Array.from(set)];
  }, [faqs, isLanding]);

  // Filtered FAQs list
  const displayFaqs = useMemo(() => {
    if (isLanding) {
      // Landing page: strictly return only 1 item
      return faqs.slice(0, 1);
    }

    return faqs.filter((item) => {
      const matchCat =
        selectedCategory === 'ALL' ||
        item.category?.toLowerCase() === selectedCategory.toLowerCase();
      const matchSearch =
        !searchQuery.trim() ||
        item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.answer.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [faqs, isLanding, selectedCategory, searchQuery]);

  const toggleAccordion = (index) => {
    setOpenIndex(openIndex === index ? -1 : index);
  };

  // Structured Data (JSON-LD) for SEO
  const faqSchema = useMemo(() => {
    if (displayFaqs.length === 0) return null;
    return {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: displayFaqs.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    };
  }, [displayFaqs]);

  return (
    <section className={`faq-sec ${isLanding ? 'faq-sec--landing' : ''} ${className}`}>
      {/* Dynamic Schema Injection for Google SEO */}
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      <div className="container faq-sec__container">
        {/* Header Block */}
        <div className="faq-sec__header">
          <div className="faq-sec__badge">
            <Sparkles size={14} className="faq-sec__badge-icon" />
            <span>{badgeText || (isLanding ? 'Quick Answer & Clarity' : 'Knowledge Base & Answers')}</span>
          </div>

          <h2 className="faq-sec__title">
            {title ||
              (isLanding ? (
                <>
                  Frequently Asked <span className="faq-sec__gradient-text">Question</span>
                </>
              ) : (
                <>
                  Frequently Asked <span className="faq-sec__gradient-text">Questions</span>
                </>
              ))}
          </h2>

          <p className="faq-sec__subtitle">
            {subtitle ||
              (isLanding
                ? 'Get immediate clarity on how we engineer scalable digital platforms, deliver projects on time, and build long-term technology partnerships.'
                : 'Clear, transparent answers regarding our custom software engineering, eCommerce architectures, agile delivery timelines, and post-launch support.')}
          </p>
        </div>

        {/* Optional Search Bar (Non-landing) */}
        {!isLanding && showSearch && (
          <div className="faq-sec__search-wrap">
            <div className="faq-sec__search-box">
              <Search size={18} className="faq-sec__search-icon" />
              <input
                type="text"
                placeholder="Search any question or keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="faq-sec__search-input"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="faq-sec__search-clear"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Optional Category Pills (Non-landing & when > 1 category exists) */}
        {!isLanding && showCategories && categories.length > 2 && (
          <div className="faq-sec__categories">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`faq-sec__cat-btn ${selectedCategory === cat ? 'is-active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat === 'ALL' ? 'All Questions' : cat}
              </button>
            ))}
          </div>
        )}

        {/* Accordion Container */}
        <div className={`faq-sec__accordion ${isLanding ? 'faq-sec__accordion--landing' : ''}`}>
          {loading ? (
            <div className="faq-sec__loading">
              <div className="faq-sec__spinner" />
              <span>Loading questions...</span>
            </div>
          ) : displayFaqs.length === 0 ? (
            <div className="faq-sec__empty">
              <HelpCircle size={36} className="faq-sec__empty-icon" />
              <p>No questions matched your search criteria.</p>
              <button
                type="button"
                className="faq-sec__reset-btn"
                onClick={() => {
                  setSelectedCategory('ALL');
                  setSearchQuery('');
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            displayFaqs.map((faq, idx) => {
              const isOpen = openIndex === idx;

              return (
                <div
                  key={faq.id || idx}
                  className={`faq-sec__item ${isOpen ? 'is-open' : ''} ${isLanding ? 'faq-sec__item--landing' : ''
                    }`}
                >
                  <button
                    type="button"
                    className="faq-sec__question-btn"
                    onClick={() => toggleAccordion(idx)}
                    aria-expanded={isOpen}
                  >
                    <div className="faq-sec__q-left">
                      <span className="faq-sec__index">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <h3 className="faq-sec__question-text">{faq.question}</h3>
                    </div>

                    <div className="faq-sec__toggle-icon-box">
                      <ChevronDown
                        size={20}
                        className={`faq-sec__chevron ${isOpen ? 'is-rotated' : ''}`}
                      />
                    </div>
                  </button>

                  <div
                    className="faq-sec__answer-wrapper"
                    style={{
                      maxHeight: isOpen ? '600px' : '0px',
                      opacity: isOpen ? 1 : 0,
                    }}
                  >
                    <div className="faq-sec__answer-content">
                      <p>{faq.answer}</p>

                      {/* {isLanding && (
                        <div className="faq-sec__landing-footer">


                          <Link to="/faq" className="faq-sec__view-all-link">
                            <span>Explore all questions</span>
                            <ArrowRight size={15} />
                          </Link>
                        </div>
                      )} */}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Landing Page Action Strip (Show link to full FAQ page) */}
        {isLanding && (
          <div className="faq-sec__landing-more">
            <span className="faq-sec__landing-more-text">
              Looking for answers about pricing, maintenance contracts, or technology stack options?
            </span>
            <Link to="/faq" className="faq-sec__landing-more-btn">
              <span>View All Frequently Asked Questions</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        )}

        {/* Optional Interactive Contact CTA Strip (Non-landing) */}
        {!isLanding && showContactCta && (
          <div className="faq-sec__cta-banner">
            <div className="faq-sec__cta-info">
              <div className="faq-sec__cta-icon-box">
                <MessageSquare size={24} />
              </div>
              <div>
                <h4 className="faq-sec__cta-title">Still have questions regarding your project?</h4>
                <p className="faq-sec__cta-desc">
                  Our solution architects provide complimentary discovery calls to discuss your requirements, tech stacks, and delivery timelines.
                </p>
              </div>
            </div>

            <div className="faq-sec__cta-actions">
              <button
                type="button"
                className="faq-sec__cta-btn-primary"
                onClick={openModal}
              >
                <span>Get Free Consultation</span>
                <ArrowRight size={16} />
              </button>
              <Link to="/contact-us" className="faq-sec__cta-btn-secondary">
                Contact Team
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

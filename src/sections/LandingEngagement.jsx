import React from 'react';
import { Check, ArrowRight } from 'lucide-react';
import { useConsult } from '../context/ConsultContext';
import './LandingGrowthSections.css';

const ENGAGEMENT_MODELS = [
  {
    badge: 'Fixed Scope',
    title: 'Project-Based Delivery',
    desc: 'Ideal for custom websites, Shopify/WooCommerce launches, brand identity systems, and well-defined MVP builds.',
    features: [
      'Locked scope, fixed cost & milestone schedule',
      'Dedicated UI/UX designer + full-stack lead',
      'Core Web Vitals & technical SEO baseline included',
      '30-day post-launch warranty & team training',
    ],
    cta: 'Scope Your Project',
    featured: false,
  },
  {
    badge: 'Most Popular',
    title: 'Dedicated Engineering & Growth Pod',
    desc: 'Ideal for scaling businesses that need continuous product engineering, mobile app releases, and ROI-driven marketing.',
    features: [
      'Cross-functional pod: Engineering, Design & QA',
      'Weekly sprint planning & live staging demos',
      'Integrated SEO, Google/Meta Ads & CRO sprints',
      'Direct Slack/WhatsApp channel with senior leads',
    ],
    cta: 'Book a Pod Consultation',
    featured: true,
  },
  {
    badge: 'AI & Automation',
    title: 'AI Systems & Workflow Retainer',
    desc: 'Ideal for teams automating lead qualification, customer support, and internal knowledge workflows with AI.',
    features: [
      'Custom AI chatbots, voice agents & RAG pipelines',
      'CRM, WhatsApp, ERP & webhook integrations',
      'Prompt evaluation, guardrails & latency tuning',
      'Real-time BI dashboards & monthly optimization',
    ],
    cta: 'Explore AI Automation',
    featured: false,
  },
];

export default function LandingEngagement() {
  const { openModal } = useConsult();

  return (
    <section className="lgs-section lgs-section--engagement" aria-label="Engagement Models">
      <div className="container">
        <div className="lgs-header">
          <div className="lgs-header-left">
            <span className="lgs-eyebrow">Flexible Partnerships</span>
            <h2 className="lgs-title">Choose How We Build Together</h2>
            <p className="lgs-sub">
              Whether you need a fixed-scope launch, an embedded engineering pod, or custom AI automation, our engagement models adapt to your stage of growth.
            </p>
          </div>
        </div>

        <div className="lgs-eng-grid">
          {ENGAGEMENT_MODELS.map((model) => (
            <div
              key={model.title}
              className={`lgs-eng-card ${model.featured ? 'lgs-eng-card--featured' : ''}`}
            >
              <span className="lgs-eng-badge">{model.badge}</span>
              <h3 className="lgs-eng-title">{model.title}</h3>
              <p className="lgs-eng-desc">{model.desc}</p>

              <ul className="lgs-eng-list">
                {model.features.map((feat) => (
                  <li key={feat}>
                    <Check size={15} />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <button type="button" onClick={openModal} className="lgs-eng-btn">
                <span>{model.cta}</span>
                <ArrowRight size={15} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

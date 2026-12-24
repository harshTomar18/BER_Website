import React from 'react';
import { Compass, Layers, Code2, Rocket, CheckCircle2 } from 'lucide-react';
import OdometerNumber from '../components/OdometerNumber';
import './LandingGrowthSections.css';

const WORKFLOW_STEPS = [
  {
    num: '01',
    icon: Compass,
    title: 'Discovery & Technical Blueprint',
    desc: 'We audit your business goals, user flows, SEO/ad targets, and system integrations to lock down a clear architecture and milestone plan.',
    deliverable: 'Architecture Spec & Fixed Roadmap',
  },
  {
    num: '02',
    icon: Layers,
    title: 'UI/UX Design & Prototyping',
    desc: 'Our product designers craft high-contrast, conversion-focused Figma prototypes and responsive design tokens tailored to your brand identity.',
    deliverable: 'Interactive Figma Design System',
  },
  {
    num: '03',
    icon: Code2,
    title: 'Full-Stack Agile Engineering',
    desc: 'Senior engineers ship weekly staging builds using Next.js, React, Node.js, Flutter, or Shopify/WooCommerce—backed by automated QA and security reviews.',
    deliverable: 'Weekly Live Staging Releases',
  },
  {
    num: '04',
    icon: Rocket,
    title: 'Launch, Telemetry & Scale',
    desc: 'Zero-downtime deployment with Core Web Vitals optimization, GA4/GTM conversion tracking, technical SEO schema, and post-launch SLA support.',
    deliverable: 'Production Handover & Growth SLA',
  },
];

const SLA_METRICS = [
  { value: 'Dedicated', label: 'Senior Engineering Desk' },
  { value: 'Weekly', label: 'Live Staging Demos' },
  { value: '100%', label: 'IP & Source Code Ownership' },
  { value: '99.98%', label: 'Uptime Reliability Target' },
];

export default function LandingWorkflow() {
  return (
    <section className="lgs-section lgs-section--alt" aria-label="How We Deliver">
      <div className="container">
        <div className="lgs-header">
          <div className="lgs-header-left">
            <span className="lgs-eyebrow">Engineering Process</span>
            <h2 className="lgs-title">From First Blueprint to Live Scale</h2>
            <p className="lgs-sub">
              Every project runs through a structured four-stage delivery pipeline—so timelines stay predictable, code stays clean, and business outcomes remain measurable.
            </p>
          </div>
        </div>

        <div className="lgs-workflow-grid">
          {WORKFLOW_STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.num} className="lgs-step-card">
                <div className="lgs-step-top">
                  <span className="lgs-step-num">STAGE {step.num}</span>
                  <span className="lgs-step-icon" aria-hidden="true">
                    <Icon size={18} />
                  </span>
                </div>
                <h3 className="lgs-step-title">{step.title}</h3>
                <p className="lgs-step-desc">{step.desc}</p>
                <div className="lgs-step-deliverable">
                  <CheckCircle2 size={14} />
                  <span>{step.deliverable}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lgs-sla-strip">
          {SLA_METRICS.map((item) => (
            <div key={item.label} className="lgs-sla-item">
              <span className="lgs-sla-val"><OdometerNumber value={item.value} /></span>
              <span className="lgs-sla-lbl">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

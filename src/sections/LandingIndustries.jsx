import React from 'react';
import {
  ShoppingBag,
  Cpu,
  HeartPulse,
  Building2,
  Landmark,
  GraduationCap,
} from 'lucide-react';
import './LandingGrowthSections.css';

const INDUSTRIES = [
  {
    icon: ShoppingBag,
    title: 'D2C & Retail eCommerce',
    desc: 'High-converting Shopify, WooCommerce, and headless storefronts built for fast mobile checkouts, GST invoicing, and real-time ERP inventory sync.',
    tags: ['Shopify Plus', 'Razorpay & Stripe', 'ERP Sync'],
  },
  {
    icon: Cpu,
    title: 'SaaS & B2B Platforms',
    desc: 'Multi-tenant web applications, role-based access dashboards, subscription billing, and resilient REST/GraphQL API architectures.',
    tags: ['Next.js', 'Multi-Tenant', 'Cloud APIs'],
  },
  {
    icon: HeartPulse,
    title: 'Healthcare & Wellness',
    desc: 'Patient booking portals, telemedicine mobile apps, and automated appointment & CRM workflows designed for reliability and data privacy.',
    tags: ['Booking Portals', 'Mobile Apps', 'CRM Automation'],
  },
  {
    icon: Building2,
    title: 'Real Estate & PropTech',
    desc: 'Interactive property showcases, high-intent lead generation funnels, and AI-powered WhatsApp & CRM lead qualification.',
    tags: ['Lead Funnels', 'AI Chatbots', 'Performance Ads'],
  },
  {
    icon: Landmark,
    title: 'FinTech & Legal Services',
    desc: 'Encrypted client portals, automated document extraction pipelines, and enterprise knowledge bases powered by RAG.',
    tags: ['Client Portals', 'LLM & RAG', 'Audit Trails'],
  },
  {
    icon: GraduationCap,
    title: 'Education & EdTech',
    desc: 'Custom learning management systems, live cohort platforms, and cross-platform Flutter mobile apps for students and educators.',
    tags: ['LMS Platforms', 'Flutter Apps', 'Video Streaming'],
  },
];

export default function LandingIndustries() {
  return (
    <section className="lgs-section" aria-label="Industries We Serve">
      <div className="container">
        <div className="lgs-header">
          <div className="lgs-header-left">
            <span className="lgs-eyebrow">Domain Expertise</span>
            <h2 className="lgs-title">Built for High-Growth Industries</h2>
            <p className="lgs-sub">
              We pair senior engineering with domain-specific workflows—delivering software, storefronts, and growth systems tailored to how your market actually buys.
            </p>
          </div>
        </div>

        <div className="lgs-ind-grid">
          {INDUSTRIES.map((ind) => {
            const Icon = ind.icon;
            return (
              <div key={ind.title} className="lgs-ind-card">
                <div className="lgs-ind-head">
                  <span className="lgs-ind-icon" aria-hidden="true">
                    <Icon size={19} />
                  </span>
                  <h3 className="lgs-ind-title">{ind.title}</h3>
                </div>
                <p className="lgs-ind-desc">{ind.desc}</p>
                <div className="lgs-ind-tags">
                  {ind.tags.map((tag) => (
                    <span key={tag} className="lgs-ind-tag">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

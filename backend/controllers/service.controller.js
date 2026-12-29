import Service from '../models/Service.model.js';
import SubService from '../models/SubService.model.js';
import { SUB_SERVICES_SEED } from '../data/subServicesSeed.js';
import { resolveDeliverableImage } from '../data/deliverableImageMap.js';
import { apiResponse } from '../utils/apiResponse.js';

// Build complete data for each service
const buildCompleteServiceData = (base) => {
  const title = base.title || '';
  const tagline = base.tagline || '';

  const defaultShowcase = {
    badge: 'Interactive Architecture Showcase',
    title: title,
    tagline: tagline,
    items: [
      {
        num: '01',
        tag: 'Core Performance',
        title: 'Global Edge CDN Delivery',
        desc: 'Engineered with micro-frontend hydration, automated asset compression, and edge CDN routing achieving sub-400ms TTFB worldwide.',
        metric: 'Sub-400ms TTFB • 99/100 Lighthouse',
        hudBadge: 'EDGE PERFORMANCE ENGINE',
        icon: 'Zap',
        image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1400&q=85',
      },
      {
        num: '02',
        tag: 'Cyber Defense',
        title: 'Zero-Trust Bank-Grade Security',
        desc: 'End-to-end TLS 1.3 encryption, automated DDoS shielding, continuous dependency vulnerability audits, and sanitized input validation.',
        metric: 'A+ SSL Rating • 100% OWASP Compliance',
        hudBadge: 'ZERO-TRUST CYBER SHIELD',
        icon: 'ShieldCheck',
        image: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1400&q=85',
      },
      {
        num: '03',
        tag: 'Cloud Integration',
        title: 'Modular Headless Integration Mesh',
        desc: 'Bi-directional webhooks and resilient event-driven pipelines seamlessly connecting ERP, CRM, marketing automation, and custom admin portals.',
        metric: 'Sub-50ms REST & GraphQL Gateways',
        hudBadge: 'ENTERPRISE INTEGRATION MESH',
        icon: 'Cpu',
        image: '/images/ber_capabilities_mockup.jpg',
      },
    ],
  };

  const defaultDeliverables = {
    eyebrow: 'Core Architecture',
    title: 'Explore Key Deliverables & Systems',
    subtitle:
      'Scroll down through the deliverables or select any module to inspect detailed architecture specifications.',
    items: (base.capabilities || []).slice(0, 4).map((cap, idx) => {
      const fallbackTitle = cap?.title ? cap.title.split('&')[0].trim() : `Module ${String(idx + 1).padStart(2, '0')}`;
      const sampleImages = [
        'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=1400&q=85',
        'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1400&q=85',
        'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1400&q=85',
        '/images/ber_capabilities_mockup.jpg',
      ];
      return {
        title: cap.title || '',
        desc: cap.desc || '',
        hudTag: `${fallbackTitle} Architecture`,
        metric: idx === 0 ? '60 FPS • WCAG 2.1 AA Compliant' : idx === 1 ? '99/100 Lighthouse • Sub-400ms FCP' : 'Enterprise Certified SLA',
        icon: cap.icon || 'Layout',
        image: resolveDeliverableImage(cap.title) || sampleImages[idx % sampleImages.length],
        deliverables: [
          `Production-ready modular engineering architecture tailored for ${cap?.title || 'this deliverable'}.`,
          'Exhaustive cross-device verification, security hardening, and performance benchmarking.',
          'Comprehensive source code documentation, versioning, and seamless API handover.',
        ],
      };
    }),
  };

  return {
    ...base,
    eyebrow: base.eyebrow || 'Enterprise Service Overview',
    architectureShowcase: base.architectureShowcase || defaultShowcase,
    keyDeliverables: base.keyDeliverables || defaultDeliverables,
    techStackHeader: base.techStackHeader || {
      eyebrow: 'Battle-Tested Stack',
      title: 'Technologies & Frameworks',
      subtitle: 'Modern, high-performance tools selected for fault-tolerant scalability and long-term security.',
    },
    processHeader: base.processHeader || {
      eyebrow: 'Execution Roadmap',
      title: 'Our 4-Step Agile Delivery Process',
      subtitle: 'Transparent sprint iterations with continuous staging reviews and zero surprise delays.',
    },
    benefitsHeader: base.benefitsHeader || {
      eyebrow: 'Measurable ROI',
      title: 'Target Commercial Outcomes',
      subtitle: 'Concrete performance metrics and business impact we target for every deployment.',
    },
    guarantees: base.guarantees || [
      {
        icon: 'ShieldCheck',
        title: '100% NDA Protection',
        desc: 'Strict non-disclosure agreements with complete client source code and intellectual property ownership.',
      },
      {
        icon: 'Clock',
        title: '24h Scoping Turnaround',
        desc: 'Fast architectural review and comprehensive milestone estimation delivered within 24 business hours.',
      },
      {
        icon: 'Lock',
        title: 'OWASP Bank-Grade Security',
        desc: 'Rigorous input sanitization, automated DDoS mitigation, and SSL encryption preventing vulnerabilities.',
      },
      {
        icon: 'Award',
        title: 'Dedicated SLA Support',
        desc: 'Continuous uptime monitoring, security patching, and responsive post-launch engineering support.',
      },
    ],
    deskCard: base.deskCard || {
      badge: 'Chief Architect On Desk',
      title: 'Need Technical Scoping?',
      desc: 'Speak directly with our senior architecture lead to analyze system requirements and get a detailed quote.',
      phone: '+91 85273 35977',
      email: 'info@thebermedia.com',
      whatsapp:
        'https://wa.me/918527335977?text=Hello%20BER%20Services%2C%20I%20would%20like%20to%20inquire%20about%20your%20services.',
    },
    finalCta: base.finalCta || {
      title: 'Ready to architect your solution?',
      desc: 'Book a confidential discovery session with our senior technology team.',
      buttonText: 'Get Free Consultation',
    },
  };
};

const initialServices = [
  buildCompleteServiceData({
    slug: 'website-designing-development',
    title: 'Website Designing & Development',
    badge: 'Modern Web Engineering',
    tagline: 'Enterprise Web Engineering That Converts Visitors Into Long-Term Brand Advocates.',
    short: 'Websites that are modern, responsive, and actually built to grow your brand — not just look good sitting there.',
    order: 1,
    heroImage: '/images/services/cards/website-designing-development.jpg',
    galleryImage: '/images/services/cards/website-designing-development.jpg',
    galleryLabel: 'Website Development',
    image: '/images/services/cards/website-designing-development.jpg',
    overview: [
      "In today's digital-first economy, your website is the primary operational flagship of your brand. At BER Services, we design and develop custom, high-speed, and conversion-optimized websites engineered for flawless performance across every viewport and device.",
      "From architectural wireframing and bespoke UI/UX styling to scalable frontend development and secure CMS architectures, our senior engineering team ensures your digital footprint delivers lightning-fast load speeds, robust security protocols, and measurable commercial results.",
    ],
    long: 'We design and develop custom, responsive and SEO-ready websites that represent your brand and convert visitors into customers. From planning and UI design to development, testing and launch, we handle the whole journey.',
    capabilities: [
      { icon: 'Layout', title: 'Custom UI/UX & Responsive Design', desc: 'Bespoke design systems and mobile-first responsive layouts that captivate audiences and maximize user engagement.' },
      { icon: 'Zap', title: 'Core Web Vitals & Speed Optimization', desc: 'Optimized page rendering, asset compression, and clean code architectures benchmarked for perfect Lighthouse scores.' },
      { icon: 'Layers', title: 'Headless CMS & Admin Portals', desc: 'Effortless content editing workflows with enterprise CMS platforms including WordPress, Strapi, and custom admin dashboards.' },
      { icon: 'Search', title: 'Technical SEO & Metadata Architecture', desc: 'Structured schema markup, semantic HTML5, and automated sitemaps built to dominate Google search rankings from day one.' },
      { icon: 'ShieldCheck', title: 'Enterprise Security & SSL Protocols', desc: 'Bank-grade SSL encryption, automated DDoS safeguards, and strict input sanitization preventing vulnerabilities.' },
      { icon: 'Code2', title: 'API & Third-Party System Integrations', desc: 'Seamless connections with your ERP, CRM, payment gateways, analytics suites, and marketing automation pipelines.' },
    ],
    techStack: [
      { name: 'React', color: '#61dafb' },
      { name: 'Next.js', color: '#000000' },
      { name: 'TypeScript', color: '#3178c6' },
      { name: 'Tailwind CSS', color: '#38bdf8' },
      { name: 'Node.js', color: '#68a063' },
      { name: 'WordPress', color: '#21759b' },
    ],
    process: [
      { step: '01', title: 'Requirement & UX Blueprinting', desc: 'Deep discovery into your business objectives, competitor landscape, and target customer behavior to craft a precise architectural roadmap.' },
      { step: '02', title: 'Figma Prototyping & Design Systems', desc: 'Iterative high-fidelity UI/UX design with reusable components, interaction prototypes, and brand-aligned styling for client sign-off.' },
      { step: '03', title: 'Agile Frontend & Backend Engineering', desc: 'Developing clean, modular code with modern frameworks, rigorous cross-browser testing, and headless API integrations.' },
      { step: '04', title: 'Speed Audits, Security & Live Launch', desc: 'Rigorous staging quality assurance, Core Web Vitals benchmarking, SSL configuration, and seamless zero-downtime production deployment.' },
    ],
    benefits: [
      { value: '99/100', label: 'Core Web Vitals Focus', desc: 'Lightning-fast delivery keeping bounce rates near zero.' },
      { value: '100%', label: 'Mobile Optimized', desc: 'Flawless touch interactions on every phone and tablet.' },
      { value: '99.9%', label: 'Uptime Reliability', desc: 'Enterprise-grade hosting architecture built for high traffic.' },
      { value: '3x', label: 'Conversion Uplift', desc: 'Clear call-to-actions strategically placed to generate qualified leads.' },
    ],
    points: ['Custom UI/UX design', 'Responsive across all devices', 'SEO-ready structure', 'Fast loading & secure', 'CMS & admin panel integration'],
  }),
  buildCompleteServiceData({
    slug: 'ecommerce-website-development',
    title: 'eCommerce Website Development',
    badge: 'Omnichannel Retail & Commerce',
    tagline: 'High-Converting Digital Storefronts Built for Scalable Global Transactions.',
    short: 'Online stores that make shopping simple for your customers, with secure integrations that just work in the background.',
    order: 2,
    heroImage: '/images/services/cards/ecommerce-website-development.jpg',
    galleryImage: '/images/services/cards/ecommerce-website-development.jpg',
    galleryLabel: 'eCommerce Stores',
    image: '/images/services/cards/ecommerce-website-development.jpg',
    overview: [
      'Modern digital commerce demands unmatched reliability, lightning-fast product discovery, and frictionless checkout flows. BER Services architects bespoke eCommerce platforms designed to turn casual browsers into repeat, high-value purchasers.',
      'Whether you require a custom Shopify Plus storefront, a highly scalable WooCommerce architecture, or a tailored headless commerce solution, we integrate enterprise payment gateways, real-time inventory management, automated tax compliance, and automated logistics tracking.',
    ],
    long: 'We build scalable online stores with smooth checkout, payment gateway integration, inventory management and a customer experience that encourages repeat purchases.',
    capabilities: [
      { icon: 'ShoppingCart', title: 'Custom Shopify & WooCommerce Stores', desc: 'Tailored store architecture with bespoke themes, conversion-focused product pages, and intuitive navigation.' },
      { icon: 'CreditCard', title: 'Multi-Currency & Secure Payments', desc: 'Native integration with Stripe, Razorpay, PayPal, Apple Pay, and UPI with bank-level encryption standards.' },
      { icon: 'Layers', title: 'Real-Time Inventory & ERP Sync', desc: 'Automated catalog synchronization, multi-warehouse stock management, and back-office ERP integrations.' },
      { icon: 'Zap', title: 'One-Click Frictionless Checkout', desc: 'Optimized conversion funnels with address auto-completion and instant guest checkout to slash cart abandonment.' },
      { icon: 'Search', title: 'Smart Product Search & Filters', desc: 'Instant typeahead search, faceted filtering, and personalized product recommendations to boost average order value.' },
      { icon: 'ShieldCheck', title: 'PCI-DSS Compliance & Fraud Safeguards', desc: 'Enterprise security standards protecting sensitive customer data and preventing fraudulent transactions.' },
    ],
    techStack: [
      { name: 'Shopify Plus', color: '#96bf48' },
      { name: 'WooCommerce', color: '#7f54b3' },
      { name: 'Stripe', color: '#6772e5' },
      { name: 'Razorpay', color: '#0c2340' },
      { name: 'React', color: '#61dafb' },
      { name: 'Node.js', color: '#68a063' },
    ],
    process: [
      { step: '01', title: 'Catalog Scoping & Funnel Strategy', desc: 'Analyzing SKU hierarchies, target demographics, and checkout flows to architect the optimal buyer journey.' },
      { step: '02', title: 'High-Converting UI/UX Prototyping', desc: 'Crafting responsive mobile-first store designs, sticky cart drawers, and frictionless payment screens in Figma.' },
      { step: '03', title: 'Platform Development & Gateways', desc: 'Configuring payment APIs, shipping partners, tax calculators, and real-time inventory hooks.' },
      { step: '04', title: 'Transaction Stress Testing & Launch', desc: 'Simulating concurrent checkouts, payment failure fallbacks, and server load spikes prior to public deployment.' },
    ],
    benefits: [
      { value: '35%+', label: 'Checkout Conversion Lift', desc: 'Frictionless purchasing flows driving immediate revenue increases.' },
      { value: '<800ms', label: 'Cart Response Time', desc: 'Instant item additions without sluggish page reloads.' },
      { value: 'Level 1', label: 'PCI-DSS Compliant', desc: 'Highest standard in secure electronic payment processing.' },
      { value: '24/7', label: 'Sales Uptime', desc: 'Resilient cloud architecture prepared for festive seasonal traffic spikes.' },
    ],
    points: ['Shopify / WooCommerce / Custom stores', 'Secure payment gateways', 'Inventory & order management', 'Mobile-first shopping experience', 'Shipping & CRM integrations'],
  }),
  buildCompleteServiceData({
    slug: 'mobile-app-development',
    title: 'Mobile App Development',
    badge: 'Cross-Platform & Native Mobile',
    tagline: 'Feature-Rich iOS & Android Applications That Keep Users Actively Engaged.',
    short: 'Mobile apps that are easy for customers to use and built to genuinely connect them with your business.',
    order: 3,
    heroImage: '/images/services/cards/mobile-app-development.jpg',
    galleryImage: '/images/services/cards/mobile-app-development.jpg',
    galleryLabel: 'Mobile Apps',
    image: '/images/services/cards/mobile-app-development.jpg',
    overview: [
      'Mobile devices are the central touchpoint between modern consumers and your business. BER Services develops intuitive, high-performance iOS and Android applications utilizing cutting-edge cross-platform and native technologies.',
      'From rapid MVP prototyping to full-scale enterprise deployments, we deliver seamless 60fps animations, offline-first data caching, secure biometric authentication, and robust cloud API backends that scale effortlessly with your user base.',
    ],
    long: 'From idea to app-store launch, we create intuitive Android and iOS apps using modern cross-platform and native technologies.',
    capabilities: [
      { icon: 'Smartphone', title: 'Cross-Platform Flutter & React Native', desc: 'Single codebase efficiency delivering native performance, shared business logic, and rapid time-to-market.' },
      { icon: 'Code2', title: 'Native iOS & Android Engineering', desc: 'Dedicated Swift and Kotlin implementations for hardware-intensive applications and platform-specific capabilities.' },
      { icon: 'Zap', title: 'Offline Mode & Local Data Sync', desc: 'SQLite and local caching mechanisms ensuring full application functionality even in low-connectivity areas.' },
      { icon: 'Layers', title: 'Push Notifications & Engagement', desc: 'Personalized automated push messaging and in-app alerts powered by Firebase Cloud Messaging (FCM).' },
      { icon: 'ShieldCheck', title: 'Biometric Security & Encrypted Vaults', desc: 'Touch ID, Face ID, and AES-256 local keychain encryption protecting user data and confidential credentials.' },
      { icon: 'Sparkles', title: 'App Store & Play Store Publishing', desc: 'End-to-end management of developer accounts, guideline compliance, asset requirements, and store reviews.' },
    ],
    techStack: [
      { name: 'Flutter', color: '#02569b' },
      { name: 'React Native', color: '#61dafb' },
      { name: 'Swift (iOS)', color: '#f05138' },
      { name: 'Kotlin (Android)', color: '#7f52ff' },
      { name: 'Firebase', color: '#ffca28' },
      { name: 'Node.js', color: '#68a063' },
    ],
    process: [
      { step: '01', title: 'Mobile UX & Feature Scoping', desc: 'Defining core mobile user personas, touch journeys, device requirements, and cloud backend architecture.' },
      { step: '02', title: 'Interactive Prototype Validation', desc: 'Crafting clickable mobile prototypes in Figma to test user intuition, navigation flows, and animation physics.' },
      { step: '03', title: 'Sprint Sprints & Real Device Testing', desc: 'Engineering modular frontends with API integrations, tested across dozens of physical iOS and Android devices.' },
      { step: '04', title: 'Store Deployment & Performance Monitoring', desc: 'Navigating Apple App Store and Google Play compliance, metadata optimization, and crash analytics setup.' },
    ],
    benefits: [
      { value: '60 FPS', label: 'Fluid Motion', desc: 'Buttery-smooth UI transitions and gestures on all devices.' },
      { value: '99.8%', label: 'Crash-Free Rate', desc: 'Extensively tested against edge cases and system interruptions.' },
      { value: '2x', label: 'Faster Time to Market', desc: 'Cross-platform single codebase cutting delivery timelines in half.' },
      { value: '100%', label: 'Store Approval', desc: 'Full compliance with Apple App Store and Google Play guidelines.' },
    ],
    points: ['Android & iOS apps', 'Flutter & React Native', 'API & backend integration', 'App store deployment', 'Maintenance & support'],
  }),
  buildCompleteServiceData({
    slug: 'custom-software-development',
    title: 'Custom Software Development',
    badge: 'Enterprise Cloud Architecture',
    tagline: 'Tailor-Made Software Systems Engineered to Automate Complex Workflows and Scale Effortlessly.',
    short: "Software built around how your business actually operates, so day-to-day work gets simpler and growth doesn't feel like a struggle.",
    order: 4,
    heroImage: '/images/services/cards/custom-software-development.jpg',
    galleryImage: '/images/services/cards/custom-software-development.jpg',
    galleryLabel: 'Custom Software',
    image: '/images/services/cards/custom-software-development.jpg',
    overview: [
      'Off-the-shelf software often forces growing enterprises into rigid, inefficient processes. BER Services engineers custom, cloud-native software platforms tailored precisely to your operational workflows, compliance mandates, and scaling objectives.',
      'From custom ERP and CRM platforms to real-time administrative dashboards and microservices architectures, we construct modular, fault-tolerant software systems that streamline internal productivity and provide actionable business intelligence.',
    ],
    long: 'We develop tailor-made software — ERP, CRM, portals and automation tools — designed around your workflows and built to scale with you.',
    capabilities: [
      { icon: 'Cpu', title: 'Custom ERP, CRM & Business Portals', desc: 'Centralized systems automating supply chains, customer records, billing, and internal employee workflows.' },
      { icon: 'Layers', title: 'Microservices & REST / GraphQL APIs', desc: 'Loosely coupled modular services engineered to process high concurrent throughput with zero downtime.' },
      { icon: 'ShieldCheck', title: 'Role-Based Access Control (RBAC)', desc: 'Fine-grained permissions, audit trails, and multi-tenant isolation keeping confidential enterprise data secure.' },
      { icon: 'BarChart3', title: 'Real-Time Analytics & BI Dashboards', desc: 'Interactive data visualization suites providing operational intelligence and executive reporting in real time.' },
      { icon: 'Database', title: 'High-Concurrency Database Design', desc: 'PostgreSQL, MySQL, and Redis caching topologies architected for data integrity and sub-millisecond queries.' },
      { icon: 'Zap', title: 'Legacy Modernization & Cloud Migration', desc: 'Refactoring outdated monolithic systems into modern Docker and Kubernetes cloud-native environments.' },
    ],
    techStack: [
      { name: 'Python', color: '#3776ab' },
      { name: 'Node.js', color: '#68a063' },
      { name: 'TypeScript', color: '#3178c6' },
      { name: 'PostgreSQL', color: '#336791' },
      { name: 'Docker', color: '#2496ed' },
      { name: 'AWS Cloud', color: '#ff9900' },
    ],
    process: [
      { step: '01', title: 'System Architecture & Domain Scoping', desc: 'Mapping database schemas, entity relationship models, and user role matrices with your key business stakeholders.' },
      { step: '02', title: 'Microservices & API Architecture', desc: 'Designing secure OpenAPI specifications, authentication gateways, and modular service boundaries.' },
      { step: '03', title: 'Iterative Sprints & Automated Testing', desc: 'Writing clean, documented code backed by automated unit, integration, and security vulnerability testing.' },
      { step: '04', title: 'CI/CD Cloud Deployment & Training', desc: 'Automating zero-downtime deployment pipelines on AWS/Azure and providing exhaustive operator documentation.' },
    ],
    benefits: [
      { value: 'Zero', label: 'Vendor Lock-In', desc: 'You own 100% of the proprietary source code, IP, and database architecture.' },
      { value: '10x', label: 'Scalability Factor', desc: 'Designed to handle 10x traffic expansion without architectural refactoring.' },
      { value: '50%+', label: 'Operational Speedup', desc: 'Elimination of repetitive manual data entry and spreadsheet errors.' },
      { value: '99.98%', label: 'Cloud Uptime SLA', desc: 'Fault-tolerant multi-zone deployments ensuring uninterrupted business continuity.' },
    ],
    points: ['ERP / CRM / HRMS', 'Web portals & dashboards', 'Third-party integrations', 'Scalable architecture', 'Ongoing support'],
  }),
  buildCompleteServiceData({
    slug: 'digital-marketing',
    title: 'Digital Marketing',
    badge: 'Performance Growth & SEO',
    tagline: 'Data-Driven Performance Campaigns That Maximize Qualified Traffic and Measurable ROI.',
    short: 'Strategies backed by real data — more visibility, more engagement, more leads, and conversions that actually move the needle.',
    order: 5,
    heroImage: '/images/services/cards/digital-marketing.jpg',
    galleryImage: '/images/services/cards/digital-marketing.jpg',
    galleryLabel: 'Digital Marketing',
    image: '/images/services/cards/digital-marketing.jpg',
    overview: [
      'Traffic is vanity; qualified leads and scalable revenue are sanity. BER Services builds comprehensive, data-backed digital marketing strategies designed to position your brand directly in front of active, high-intent buyers.',
      'Combining technical Search Engine Optimization (SEO), high-yield paid search and social campaigns (Google Ads, Meta Ads), conversion rate optimization (CRO), and transparent multi-touch attribution, we ensure every marketing rupee spent yields measurable commercial return.',
    ],
    long: 'Our data-driven digital marketing covers SEO, social media, paid ads and content so your brand reaches the right audience at the right time.',
    capabilities: [
      { icon: 'Search', title: 'Technical & On-Page SEO Domination', desc: 'Comprehensive keyword research, backlink acquisition, and architectural SEO to capture top Google rankings.' },
      { icon: 'BarChart3', title: 'Google Ads & High-Intent PPC', desc: 'Hyper-targeted Search, Shopping, and Display campaigns engineered to minimize cost-per-acquisition (CPA).' },
      { icon: 'Sparkles', title: 'Meta & Social Performance Ads', desc: 'Engaging video and carousel ad creatives tailored for Instagram, Facebook, and LinkedIn audience segments.' },
      { icon: 'Zap', title: 'Conversion Rate Optimization (CRO)', desc: 'A/B landing page testing, heatmap diagnostics, and user session recordings to maximize lead conversions.' },
      { icon: 'Layers', title: 'Content Marketing & Brand Authority', desc: 'Authoritative blog articles, whitepapers, and case studies that build organic domain authority.' },
      { icon: 'ShieldCheck', title: 'Attribution & Transparent Reporting', desc: 'Real-time Looker Studio dashboards giving you 24/7 visibility into impressions, clicks, leads, and ROAS.' },
    ],
    techStack: [
      { name: 'Google Ads', color: '#4285f4' },
      { name: 'Meta Ads', color: '#0668e1' },
      { name: 'SEMrush', color: '#ff642d' },
      { name: 'Google Analytics 4', color: '#f9ab00' },
      { name: 'Looker Studio', color: '#0066ff' },
      { name: 'HubSpot', color: '#ff7a59' },
    ],
    process: [
      { step: '01', title: 'Audit & Competitor Intelligence', desc: 'Analyzing existing web traffic, competitor ad spend, keyword gaps, and customer search intent.' },
      { step: '02', title: 'Campaign Architecture & Funnel Setup', desc: 'Crafting high-converting ad copy, landing pages, tracking pixels, and server-side conversion APIs.' },
      { step: '03', title: 'Live Campaign Launch & A/B Testing', desc: 'Deploying targeted ad sets across Google & Meta, aggressively testing creatives, copy, and audience variants.' },
      { step: '04', title: 'Weekly Optimization & Scaling', desc: 'Reallocating spend to winning ad sets, negative keyword pruning, and weekly executive performance reviews.' },
    ],
    benefits: [
      { value: '3.8x', label: 'Average ROAS', desc: 'Proven returns generated across competitive commercial ad campaigns.' },
      { value: '250%+', label: 'Organic Traffic Lift', desc: 'Sustainable, non-paid visitor growth driven by rigorous technical SEO.' },
      { value: '100%', label: 'Transparent Data', desc: 'Direct live access to your ad accounts, analytics, and lead dashboards.' },
      { value: '<48h', label: 'Campaign Launch Speed', desc: 'Fast turnaround from campaign strategy sign-off to live ad delivery.' },
    ],
    points: ['Search Engine Optimization', 'Social media marketing', 'Google & Meta Ads', 'Content marketing', 'Analytics & reporting'],
  }),
  buildCompleteServiceData({
    slug: 'branding-graphic-design-services',
    title: 'Branding & Graphic Design Services',
    badge: 'Creative Identity & Design Systems',
    tagline: 'Distinctive Visual Identities That Command Authority and Foster Customer Trust.',
    short: 'A brand identity your business can be proud of — logos, brand guidelines, brochures, catalogues, marketing material and digital creatives.',
    order: 6,
    heroImage: '/images/services/cards/branding-graphic-design-services.jpg',
    galleryImage: '/images/services/cards/branding-graphic-design-services.jpg',
    galleryLabel: 'Branding & Design',
    image: '/images/services/cards/branding-graphic-design-services.jpg',
    overview: [
      'In a crowded digital marketplace, unforgettable visual branding is the differentiator between being overlooked and being chosen. BER Services creates iconic brand identities and comprehensive design systems that convey professionalism and trust.',
      'From distinctive corporate logos and typography standards to high-end sales brochures, digital advertising assets, and premium packaging, our creative studio translates your business essence into a timeless, coherent visual language.',
    ],
    long: 'We craft memorable brand identities and creatives that reflect the reliability and expertise your industry demands.',
    capabilities: [
      { icon: 'Palette', title: 'Logo Design & Visual Identity', desc: 'Original, memorable logo marks paired with versatile wordmarks and responsive brand lockups.' },
      { icon: 'Layers', title: 'Comprehensive Brand Stylebooks', desc: 'Exhaustive guidelines specifying color palettes, typography hierarchies, spacing rules, and usage standards.' },
      { icon: 'Code2', title: 'Corporate Stationery & Print Collateral', desc: 'Print-ready business cards, letterheads, presentation decks, and executive folders formatted to exact specs.' },
      { icon: 'Sparkles', title: 'Marketing Brochures & Catalogues', desc: 'High-impact multi-page corporate profiles, product brochures, and interactive digital PDF portfolios.' },
      { icon: 'Layout', title: 'Digital Social & Ad Creative Packs', desc: 'Engaging, on-brand graphics, promotional banners, and animated templates tailored for social feeds.' },
      { icon: 'ShieldCheck', title: 'Packaging & Environmental Design', desc: 'Product packaging dielines, 3D mockups, exhibition banners, and signage ready for industrial fabrication.' },
    ],
    techStack: [
      { name: 'Figma', color: '#f24e1e' },
      { name: 'Adobe Illustrator', color: '#ff9a00' },
      { name: 'Adobe Photoshop', color: '#31a8ff' },
      { name: 'Adobe InDesign', color: '#ff3366' },
      { name: 'After Effects', color: '#9999ff' },
    ],
    process: [
      { step: '01', title: 'Brand Discovery & Moodboarding', desc: 'Uncovering brand personality, core audience values, industry benchmarks, and emotional positioning.' },
      { step: '02', title: 'Concept Ideation & Vector Sketching', desc: 'Drafting distinct logo concepts, monogram variations, and typography pairing options.' },
      { step: '03', title: 'Brand System Finalization', desc: 'Refining chosen concepts into complete color palettes, typography scales, and application mockups.' },
      { step: '04', title: 'Asset Handover & Master Guidelines', desc: 'Delivering vector SVG, EPS, PDF, and high-res web assets with an exhaustive brand guide PDF.' },
    ],
    benefits: [
      { value: '100%', label: 'Original Artwork', desc: 'Completely unique, copyright-clean designs ready for trademark registration.' },
      { value: 'Vector', label: 'Infinite Resolution', desc: 'Crisp scalable graphics perfect for business cards or roadside billboards.' },
      { value: 'Cohesive', label: 'Multi-Channel Consistency', desc: 'Unified visual tone across physical print, websites, and social media.' },
      { value: 'Ready', label: 'Print-Ready Files', desc: 'CMYK color profiles and bleed marks calibrated for industrial printers.' },
    ],
    points: ['Logo & brand identity', 'Brand guidelines', 'Brochures & catalogues', 'Social media creatives', 'Packaging & print design'],
  }),
  buildCompleteServiceData({
    slug: 'ai-automation-services',
    title: 'AI Automation Services',
    badge: 'Intelligent Workflows & AI Agents',
    tagline: 'Intelligent AI Agents and Automated Workflows That Eliminate Repetitive Tasks and Multiply Team Output.',
    short: 'Smart automation and AI tools that save time, cut repetitive work and help your team focus on what matters.',
    order: 7,
    heroImage: '/images/services/cards/ai-automation-services.jpg',
    galleryImage: '/images/services/cards/ai-automation-services.jpg',
    galleryLabel: 'AI Automation',
    image: '/images/services/cards/ai-automation-services.jpg',
    overview: [
      "Artificial intelligence is no longer an experiment; it is the modern enterprise's most potent operational multiplier. BER Services builds enterprise-ready AI agents, Retrieval-Augmented Generation (RAG) knowledge systems, and multi-step workflow automations.",
      "From 24/7 intelligent customer care assistants to automated document parsing, lead qualification, and cross-platform CRM synchronization, we engineer secure AI systems that eliminate manual bottlenecks and let your talent focus on high-impact strategic work.",
    ],
    long: 'We integrate AI chatbots, workflow automation and intelligent data tools into your business so you can operate faster and smarter.',
    capabilities: [
      { icon: 'Bot', title: '24/7 Conversational AI Chatbots', desc: 'Custom-trained AI agents that understand context, answer complex queries, and resolve support tickets autonomously.' },
      { icon: 'Cpu', title: 'Enterprise RAG & Knowledge Retrieval', desc: 'Connecting private internal documents, SOPs, and product manuals securely to LLMs with strict data privacy.' },
      { icon: 'Zap', title: 'Automated Multi-App Workflows', desc: 'Trigger-action pipelines synchronizing Gmail, WhatsApp, CRMs, ERPs, and spreadsheets without manual intervention.' },
      { icon: 'Database', title: 'Intelligent Document & Data Extraction', desc: 'OCR-powered document parsing that automatically extracts invoices, contracts, and receipts into structured databases.' },
      { icon: 'ShieldCheck', title: 'Enterprise AI Governance & Privacy', desc: 'Zero-data-retention API architectures ensuring sensitive proprietary company records are never used to train public models.' },
      { icon: 'BarChart3', title: 'Predictive Analytics & Smart Alerts', desc: 'Machine learning algorithms identifying customer churn risks, inventory deficits, and sales trends proactively.' },
    ],
    techStack: [
      { name: 'OpenAI API', color: '#10a37f' },
      { name: 'Anthropic Claude', color: '#d97757' },
      { name: 'LangChain', color: '#00d2ff' },
      { name: 'Python', color: '#3776ab' },
      { name: 'Pinecone', color: '#000000' },
      { name: 'FastAPI', color: '#05998b' },
    ],
    process: [
      { step: '01', title: 'Operational Friction Audit', desc: 'Identifying high-volume repetitive tasks, support ticket bottlenecks, and manual data pipelines within your business.' },
      { step: '02', title: 'Knowledge Ingestion & Prompt Engineering', desc: 'Structuring your proprietary business data, establishing guardrails, and tuning LLM system prompts.' },
      { step: '03', title: 'System Integration & Testing', desc: 'Connecting agents with WhatsApp, your CRM, internal APIs, and databases under strict edge-case validation.' },
      { step: '04', title: 'Production Rollout & Continuous Monitoring', desc: 'Deploying with human-in-the-loop fallback safeguards, latency monitoring, and automated performance tracking.' },
    ],
    benefits: [
      { value: '80%', label: 'Routine Ticket Deflection', desc: 'Immediate resolution of standard customer questions without human intervention.' },
      { value: '<3s', label: 'Instant Response Time', desc: 'Zero wait times across customer support and internal inquiry channels.' },
      { value: '100%', label: 'Private Data Security', desc: 'Strict enterprise guardrails ensuring zero model training on your internal data.' },
      { value: '24/7', label: 'Continuous Operation', desc: 'Automations running reliably through nights, weekends, and holiday periods.' },
    ],
    points: ['AI chatbots', 'Workflow automation', 'Data extraction & analysis', 'CRM & email automation', 'Custom AI integrations'],
  }),
  buildCompleteServiceData({
    slug: 'hire-developers',
    title: 'Hire Developers',
    badge: 'Dedicated Engineers & Tech Teams',
    tagline: 'Pre-Vetted Senior Developers, Dedicated Squads, and Flexible Engagement Models Ready to Ship from Week One.',
    short: 'Hire dedicated React, Node.js, full-stack, mobile, and AI developers who plug directly into your team and ship faster.',
    order: 8,
    heroImage: '/images/services/cards/custom-software-development.jpg',
    galleryImage: '/images/services/cards/custom-software-development.jpg',
    galleryLabel: 'Hire Developers',
    image: '/images/services/cards/custom-software-development.jpg',
    overview: [
      'Scaling product delivery should not stall for months in hiring pipelines. BER Services provides pre-vetted, senior software engineers who integrate seamlessly into your Slack, Jira, GitHub, and daily standups—delivering production-ready code from week one.',
      'Whether you need a single specialist to accelerate a sprint or a cross-functional pod spanning frontend, backend, mobile, and AI/ML, our flexible monthly, hourly, and dedicated-team models give you enterprise engineering talent with complete IP ownership and zero recruitment overhead.',
    ],
    long: 'Extend your engineering capacity with dedicated frontend, backend, full-stack, mobile, and AI/ML developers aligned to your timezone, roadmap, and code standards.',
    capabilities: [
      { icon: 'Code2', title: 'Dedicated Full-Time Developers', desc: 'Exclusive senior engineers working solely on your product roadmap, codebases, and sprint goals.' },
      { icon: 'Layers', title: 'Pod & Squad Team Extension', desc: 'Cross-functional pods combining frontend, backend, mobile, QA, and architecture leadership.' },
      { icon: 'Zap', title: 'Rapid 48–72 Hour Onboarding', desc: 'Skip months of recruiting with pre-vetted developers matched to your stack and domain immediately.' },
      { icon: 'ShieldCheck', title: '100% IP Ownership & NDA', desc: 'Strict NDA protection, direct repository commits, and complete intellectual property ownership from day one.' },
      { icon: 'Cpu', title: 'Modern Tech Stack Mastery', desc: 'Production experience across React, Next.js, Node.js, Python, Flutter, AWS, Docker, and LLM integrations.' },
      { icon: 'BarChart3', title: 'Transparent Sprint Reporting', desc: 'Clear velocity tracking, daily standup updates, pull-request reviews, and predictable monthly billing.' },
    ],
    techStack: [
      { name: 'React / Next.js', color: '#1385ac' },
      { name: 'Node.js', color: '#339933' },
      { name: 'TypeScript', color: '#3178c6' },
      { name: 'Python / FastAPI', color: '#3776ab' },
      { name: 'Flutter / React Native', color: '#02569b' },
      { name: 'AWS / Docker', color: '#ff9900' },
    ],
    process: [
      { step: '01', title: 'Role & Stack Scoping', desc: 'Define required skills, seniority level, timezone overlap, and engagement duration with our tech leads.' },
      { step: '02', title: 'Shortlist & Technical Interviews', desc: 'Review curated developer profiles and interview your top candidates directly with live coding evaluation.' },
      { step: '03', title: 'Seamless Onboarding', desc: 'Plug engineers directly into your GitHub, Jira, Slack, and CI/CD pipelines with clear sprint goals.' },
      { step: '04', title: 'Ongoing Delivery & Scaling', desc: 'Track weekly milestones, review PRs directly, and scale team size up or down as your roadmap evolves.' },
    ],
    benefits: [
      { value: '72 hrs', label: 'Candidate Shortlist', desc: 'Interview pre-vetted senior developers within days, not months.' },
      { value: '100%', label: 'IP & Code Ownership', desc: 'All commits, repositories, and architecture belong completely to you.' },
      { value: '60%', label: 'Lower Hiring Overhead', desc: 'Zero recruitment fees, payroll burden, or long-term HR lock-in.' },
      { value: 'Flex', label: 'Monthly or Hourly Models', desc: 'Scale your engineering capacity up or down smoothly each sprint.' },
    ],
    points: ['React & Next.js developers', 'Node.js & backend engineers', 'Full-stack product developers', 'Mobile app developers', 'AI/ML & Python engineers'],
  }),
];

/**
 * Seed default services if none exist or upgrade existing documents
 */
export const seedDefaultServices = async () => {
  try {
    for (const serviceData of initialServices) {
      const existing = await Service.findOne({ slug: serviceData.slug });
      if (!existing) {
        await Service.create(serviceData);
      } else {
        const patch = {};
        if (!existing.architectureShowcase?.items?.length) {
          patch.eyebrow = serviceData.eyebrow;
          patch.architectureShowcase = serviceData.architectureShowcase;
          patch.keyDeliverables = serviceData.keyDeliverables;
          patch.techStackHeader = serviceData.techStackHeader;
          patch.processHeader = serviceData.processHeader;
          patch.benefitsHeader = serviceData.benefitsHeader;
          patch.guarantees = serviceData.guarantees;
          patch.deskCard = serviceData.deskCard;
          patch.finalCta = serviceData.finalCta;
        }
        if (!existing.galleryImage || !existing.galleryImage.startsWith('/uploads/')) {
          patch.galleryImage = serviceData.galleryImage;
        }
        if (!existing.image || !existing.image.startsWith('/uploads/')) {
          patch.image = serviceData.image;
        }
        if (!existing.heroImage || !existing.heroImage.startsWith('/uploads/')) {
          patch.heroImage = serviceData.heroImage;
        }
        // Sync local deliverable banner images into MongoDB without overwriting custom /uploads/
        if (Array.isArray(existing.keyDeliverables?.items) && existing.keyDeliverables.items.length > 0) {
          let changedDeliverables = false;
          const nextItems = existing.keyDeliverables.items.map((item) => {
            const mapped = resolveDeliverableImage(item.title);
            const currentImg = item.image || '';
            if (mapped && !currentImg.startsWith('/uploads/') && currentImg !== mapped) {
              changedDeliverables = true;
              const obj = typeof item.toObject === 'function' ? item.toObject() : { ...item };
              return { ...obj, image: mapped };
            }
            return typeof item.toObject === 'function' ? item.toObject() : item;
          });
          if (changedDeliverables) {
            patch['keyDeliverables.items'] = nextItems;
          }
        }
        if (Object.keys(patch).length > 0) {
          await Service.updateOne({ _id: existing._id }, { $set: patch });
        }
      }
    }
    console.log(`🌱 [Seeder] Seeded/Upgraded all default services with full interactive architecture schemas.`);
  } catch (error) {
    console.error('❌ [Seeder Error] Failed to seed/upgrade services:', error.message);
  }
};

/**
 * Seed default sub-services idempotently (adds any missing sub-services by slug)
 */
export const seedDefaultSubServices = async () => {
  try {
    const existingSlugs = new Set(
      (await SubService.find().select('slug').lean()).map((d) => d.slug)
    );
    const missing = SUB_SERVICES_SEED.filter((s) => !existingSlugs.has(s.slug));
    if (missing.length > 0) {
      await SubService.insertMany(missing, { ordered: false });
      console.log(`🌱 [Seeder] Seeded ${missing.length} sub-services into MongoDB.`);
    }
    for (const sub of SUB_SERVICES_SEED) {
      if (sub.image && sub.image.startsWith('/images/services/cards/')) {
        await SubService.updateOne(
          {
            slug: sub.slug,
            $or: [
              { image: '/images/ber_capabilities_mockup.webp' },
              { image: '' },
              { image: { $exists: false } },
            ],
          },
          { $set: { image: sub.image, heroImage: sub.heroImage || sub.image } }
        );
      }
    }

    // Sync local deliverable banner images into all SubService docs in MongoDB
    const allSubs = await SubService.find({ 'keyDeliverables.items.0': { $exists: true } });
    for (const doc of allSubs) {
      let changed = false;
      const nextItems = doc.keyDeliverables.items.map((item) => {
        const mapped = resolveDeliverableImage(item.title);
        const currentImg = item.image || '';
        if (mapped && !currentImg.startsWith('/uploads/') && currentImg !== mapped) {
          changed = true;
          const obj = typeof item.toObject === 'function' ? item.toObject() : { ...item };
          return { ...obj, image: mapped };
        }
        return typeof item.toObject === 'function' ? item.toObject() : item;
      });
      if (changed) {
        await SubService.updateOne(
          { _id: doc._id },
          { $set: { 'keyDeliverables.items': nextItems } }
        );
      }
    }
  } catch (error) {
    console.error('❌ [Seeder Error] Failed to seed sub-services:', error.message);
  }
};

/**
 * Public: Get all active services (with lightweight subServices list attached)
 * GET /api/v1/services
 */
export const getPublicServices = async (req, res, next) => {
  try {
    const [services, subServices] = await Promise.all([
      Service.find({ isActive: true }).sort({ order: 1, createdAt: 1 }).lean(),
      SubService.find({ isActive: true })
        .select('_id parentSlug slug title short badge order')
        .sort({ order: 1, createdAt: 1 })
        .lean(),
    ]);

    const subMap = new Map();
    for (const sub of subServices) {
      if (!subMap.has(sub.parentSlug)) subMap.set(sub.parentSlug, []);
      subMap.get(sub.parentSlug).push(sub);
    }

    const enriched = services.map((s) => ({
      ...s,
      subServices: subMap.get(s.slug) || [],
    }));

    return apiResponse.success(res, { services: enriched }, 'Services fetched successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Public: Get single service by slug (also supports direct sub-service slug fallback)
 * GET /api/v1/services/:slug
 */
export const getPublicServiceBySlug = async (req, res, next) => {
  try {
    const slug = (req.params.slug || '').toLowerCase();
    const service = await Service.findOne({ slug, isActive: true }).lean();

    if (service) {
      const subServices = await SubService.find({ parentSlug: service.slug, isActive: true })
        .select('_id parentSlug slug title short badge order')
        .sort({ order: 1, createdAt: 1 })
        .lean();
      return apiResponse.success(
        res,
        { service: { ...service, subServices } },
        'Service retrieved successfully'
      );
    }

    // Fallback: check if slug belongs directly to a SubService
    const subService = await SubService.findOne({ slug, isActive: true }).lean();
    if (subService) {
      const [parentService, siblingSubServices] = await Promise.all([
        Service.findOne({ slug: subService.parentSlug, isActive: true })
          .select('slug title')
          .lean(),
        SubService.find({ parentSlug: subService.parentSlug, isActive: true })
          .select('_id parentSlug slug title short badge order')
          .sort({ order: 1, createdAt: 1 })
          .lean(),
      ]);
      return apiResponse.success(
        res,
        {
          service: { ...subService, isSubService: true },
          parentService,
          siblingSubServices,
        },
        'Sub-service retrieved successfully'
      );
    }

    return apiResponse.error(res, 'Service not found.', 404);
  } catch (error) {
    next(error);
  }
};

/**
 * Public: Get single sub-service by parentSlug and subSlug
 * GET /api/v1/services/:parentSlug/:subSlug
 */
export const getPublicSubServiceBySlug = async (req, res, next) => {
  try {
    const parentSlug = (req.params.parentSlug || '').toLowerCase();
    const subSlug = (req.params.subSlug || '').toLowerCase();

    const subService = await SubService.findOne({
      parentSlug,
      slug: subSlug,
      isActive: true,
    }).lean();

    if (!subService) {
      return apiResponse.error(res, 'Sub-service not found.', 404);
    }

    const [parentService, siblingSubServices] = await Promise.all([
      Service.findOne({ slug: parentSlug, isActive: true }).select('slug title').lean(),
      SubService.find({ parentSlug, isActive: true })
        .select('_id parentSlug slug title short badge order')
        .sort({ order: 1, createdAt: 1 })
        .lean(),
    ]);

    return apiResponse.success(
      res,
      {
        service: { ...subService, isSubService: true },
        parentService,
        siblingSubServices,
      },
      'Sub-service retrieved successfully'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Get all services (active + inactive)
 * GET /api/v1/services/admin/all
 */
export const getAdminServices = async (req, res, next) => {
  try {
    const services = await Service.find().sort({ order: 1, createdAt: 1 });
    return apiResponse.success(res, { services }, 'Admin services fetched successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Create new service
 * POST /api/v1/services/admin
 */
export const createAdminService = async (req, res, next) => {
  try {
    const { slug } = req.body;
    if (!slug || !req.body.title) {
      return apiResponse.error(res, 'Service title and slug are required.', 400);
    }

    const existing = await Service.findOne({ slug: slug.toLowerCase().trim() });
    if (existing) {
      return apiResponse.error(res, `A service with slug "${slug}" already exists.`, 400);
    }

    const newService = await Service.create({
      ...req.body,
      slug: slug.toLowerCase().trim(),
    });

    return apiResponse.success(res, { service: newService }, 'Service created successfully', 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Update service by ID
 * PUT /api/v1/services/admin/:id
 */
export const updateAdminService = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (updateData.slug) {
      updateData.slug = updateData.slug.toLowerCase().trim();
      const duplicate = await Service.findOne({ slug: updateData.slug, _id: { $ne: id } });
      if (duplicate) {
        return apiResponse.error(res, `Slug "${updateData.slug}" is already in use by another service.`, 400);
      }
    }

    const updated = await Service.findByIdAndUpdate(
      id,
      { $set: updateData },
      { returnDocument: 'after', runValidators: true }
    );

    if (!updated) {
      return apiResponse.error(res, 'Service not found.', 404);
    }

    return apiResponse.success(res, { service: updated }, 'Service updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Delete service by ID
 * DELETE /api/v1/services/admin/:id
 */
export const deleteAdminService = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await Service.findByIdAndDelete(id);
    if (!deleted) {
      return apiResponse.error(res, 'Service not found.', 404);
    }
    return apiResponse.success(res, { id }, 'Service deleted successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Upload Service Image / Artwork
 * POST /api/v1/services/admin/upload-image
 */
export const uploadServiceImageHandler = async (req, res, next) => {
  try {
    if (!req.file) {
      return apiResponse.error(res, 'No image file uploaded. Please attach an image.', 400);
    }

    const fileUrl = `/uploads/services/${req.file.filename}`;

    return apiResponse.success(
      res,
      {
        url: fileUrl,
        filename: req.file.filename,
        size: req.file.size,
        mimetype: req.file.mimetype,
      },
      'Service image uploaded successfully',
      201
    );
  } catch (error) {
    next(error);
  }
};

// =========================================================================
// ADMIN SUB-SERVICES CRUD
// =========================================================================

export const getAdminSubServices = async (req, res, next) => {
  try {
    const filter = req.query.parentSlug ? { parentSlug: req.query.parentSlug.toLowerCase() } : {};
    const subServices = await SubService.find(filter).sort({ parentSlug: 1, order: 1, createdAt: 1 });
    return apiResponse.success(res, { subServices }, 'Admin sub-services fetched successfully');
  } catch (error) {
    next(error);
  }
};

export const createAdminSubService = async (req, res, next) => {
  try {
    const { parentSlug, slug, title } = req.body;
    if (!parentSlug || !slug || !title) {
      return apiResponse.error(res, 'parentSlug, slug, and title are required.', 400);
    }
    const cleanSlug = slug.toLowerCase().trim();
    const existing = await SubService.findOne({ slug: cleanSlug });
    if (existing) {
      return apiResponse.error(res, `A sub-service with slug "${cleanSlug}" already exists.`, 400);
    }
    const created = await SubService.create({
      ...req.body,
      parentSlug: parentSlug.toLowerCase().trim(),
      slug: cleanSlug,
    });
    return apiResponse.success(res, { subService: created }, 'Sub-service created successfully', 201);
  } catch (error) {
    next(error);
  }
};

export const updateAdminSubService = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };
    if (updateData.slug) {
      updateData.slug = updateData.slug.toLowerCase().trim();
      const duplicate = await SubService.findOne({ slug: updateData.slug, _id: { $ne: id } });
      if (duplicate) {
        return apiResponse.error(res, `Slug "${updateData.slug}" is already in use.`, 400);
      }
    }
    if (updateData.parentSlug) {
      updateData.parentSlug = updateData.parentSlug.toLowerCase().trim();
    }
    const updated = await SubService.findByIdAndUpdate(
      id,
      { $set: updateData },
      { returnDocument: 'after', runValidators: true }
    );
    if (!updated) {
      return apiResponse.error(res, 'Sub-service not found.', 404);
    }
    return apiResponse.success(res, { subService: updated }, 'Sub-service updated successfully');
  } catch (error) {
    next(error);
  }
};

export const deleteAdminSubService = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await SubService.findByIdAndDelete(id);
    if (!deleted) {
      return apiResponse.error(res, 'Sub-service not found.', 404);
    }
    return apiResponse.success(res, { id }, 'Sub-service deleted successfully');
  } catch (error) {
    next(error);
  }
};

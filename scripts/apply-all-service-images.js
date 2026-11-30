import 'dotenv/config';
import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';

const servicesImageConfig = {
  'website-designing-development': {
    heroImage: '/images/services/inner/core-web-vitals-and-speed-optimization.webp',
    image: '/images/services/inner/headless-cms-and-admin-portals.webp',
    galleryImage: '/images/services/inner/headless-cms-and-admin-portals.webp',
    deliverablesMap: {
      'Custom UI/UX & Responsive Design': '/images/services/inner/core-web-vitals-and-speed-optimization.webp',
      'Core Web Vitals & Speed Optimization': '/images/services/inner/core-web-vitals-and-speed-optimization.webp',
      'Headless CMS & Admin Portals': '/images/services/inner/headless-cms-and-admin-portals.webp',
      'Technical SEO & Metadata Architecture': '/images/services/inner/technical-seo-and-metadata-architecture.webp',
    },
  },
  'ecommerce-website-development': {
    heroImage: '/images/services/inner/ecommerce-store.webp',
    image: '/images/services/outer/ecommerce-store.webp',
    galleryImage: '/images/services/outer/ecommerce-store.webp',
    deliverablesMap: {
      'Custom Shopify & WooCommerce Stores': '/images/services/inner/one-click-frictionless-checkout.webp',
      'Multi-Currency & Secure Payments': '/images/services/inner/multi-currency-and-secure-payments.webp',
      'Real-Time Inventory & ERP Sync': '/images/services/inner/real-time-inventory-and-erp-sync.webp',
      'One-Click Frictionless Checkout': '/images/services/inner/one-click-frictionless-checkout.webp',
    },
  },
  'mobile-app-development': {
    heroImage: '/images/services/inner/native-ios-and-android-engineering.webp',
    image: '/images/services/inner/cross-platform-flutter-and-react-native.webp',
    galleryImage: '/images/services/inner/cross-platform-flutter-and-react-native.webp',
    deliverablesMap: {
      'Cross-Platform Flutter & React Native': '/images/services/inner/cross-platform-flutter-and-react-native.webp',
      'Native iOS & Android Engineering': '/images/services/inner/native-ios-and-android-engineering.webp',
      'Offline Mode & Local Data Sync': '/images/services/inner/offline-mode-and-local-data-sync.webp',
      'Push Notifications & Engagement': '/images/services/inner/push-notifications-and-engagement.webp',
    },
  },
  'custom-software-development': {
    heroImage: '/images/services/inner/custom-erp-crm-and-business-portals.webp',
    image: '/images/services/inner/custom-erp-crm-and-business-portals.webp',
    galleryImage: '/images/services/inner/microservices-and-rest-graphql-apis.webp',
    deliverablesMap: {
      'Custom ERP, CRM & Business Portals': '/images/services/inner/custom-erp-crm-and-business-portals.webp',
      'Microservices & REST _ GraphQL APIs': '/images/services/inner/microservices-and-rest-graphql-apis.webp',
      'Role-Based Access Control (RBAC)': '/images/services/inner/role-based-access-control-rbac.webp',
      'Real-Time Analytics & BI Dashboards': '/images/services/inner/real-time-analytics-and-bi-dashboards.webp',
    },
  },
  'digital-marketing': {
    heroImage: '/images/services/inner/digital-marketing.webp',
    image: '/images/services/outer/digital-marketing.webp',
    galleryImage: '/images/services/outer/digital-marketing.webp',
    deliverablesMap: {
      'Technical & On-Page SEO Domination': '/images/services/inner/technical-and-on-page-seo-domination.webp',
      'Google Ads & High-Intent PPC': '/images/services/inner/google-ads-and-high-intent-ppc.webp',
      'Meta & Social Performance Ads': '/images/services/inner/meta-and-social-performance-ads.webp',
      'Conversion Rate Optimization (CRO)': '/images/services/inner/conversion-rate-optimization-cro.webp',
    },
  },
  'branding-graphic-design-services': {
    heroImage: '/images/services/inner/branding-and-design.webp',
    image: '/images/services/outer/branding-and-design.webp',
    galleryImage: '/images/services/outer/branding-and-design.webp',
    deliverablesMap: {
      'Logo Design & Visual Identity': '/images/services/inner/logo-design-and-visual-identity.webp',
      'Comprehensive Brand Stylebooks': '/images/services/inner/comprehensive-brand-stylebooks.webp',
      'Corporate Stationery & Print Collateral': '/images/services/inner/corporate-stationery-and-print-collateral.webp',
      'Marketing Brochures & Catalogues': '/images/services/inner/marketing-brochures-and-catalogues.webp',
    },
  },
  'ai-automation-services': {
    heroImage: '/images/services/inner/ai-automation-services.webp',
    image: '/images/services/inner/ai-automation-services.webp',
    galleryImage: '/images/services/inner/24-7-conversational-ai-chatbots.webp',
    deliverablesMap: {
      '24/7 Conversational AI Chatbots': '/images/services/inner/24-7-conversational-ai-chatbots.webp',
      'Enterprise RAG & Knowledge Retrieval': '/images/services/inner/enterprise-rag-and-knowledge-retrieval.webp',
      'Automated Multi-App Workflows': '/images/services/inner/automated-multi-app-workflows.webp',
      'Intelligent Document & Data Extraction': '/images/services/inner/intelligent-document-and-data-extraction.webp',
    },
  },
};

async function updateDb() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✓ Connected to MongoDB Atlas');

  const collection = mongoose.connection.collection('services');

  for (const [slug, cfg] of Object.entries(servicesImageConfig)) {
    const existing = await collection.findOne({ slug });
    if (!existing) {
      console.warn(`Service not found for slug: ${slug}`);
      continue;
    }

    const updateSet = {
      heroImage: cfg.heroImage,
      image: cfg.image,
      galleryImage: cfg.galleryImage,
    };

    // Update keyDeliverables items
    if (existing.keyDeliverables?.items && Array.isArray(existing.keyDeliverables.items)) {
      const updatedDeliverables = existing.keyDeliverables.items.map((item) => {
        let matchedImage = item.image;
        for (const [delTitle, imgUrl] of Object.entries(cfg.deliverablesMap)) {
          if (
            (item.title && item.title.toLowerCase().includes(delTitle.toLowerCase())) ||
            delTitle.toLowerCase().includes((item.title || '').toLowerCase())
          ) {
            matchedImage = imgUrl;
            break;
          }
        }
        return {
          ...item,
          image: matchedImage || cfg.heroImage,
        };
      });
      updateSet['keyDeliverables.items'] = updatedDeliverables;
    }

    // Update capabilities
    if (existing.capabilities && Array.isArray(existing.capabilities)) {
      const updatedCapabilities = existing.capabilities.map((cap) => {
        let matchedImage = cap.image;
        for (const [delTitle, imgUrl] of Object.entries(cfg.deliverablesMap)) {
          if (
            (cap.title && cap.title.toLowerCase().includes(delTitle.toLowerCase())) ||
            delTitle.toLowerCase().includes((cap.title || '').toLowerCase())
          ) {
            matchedImage = imgUrl;
            break;
          }
        }
        return {
          ...cap,
          image: matchedImage || cfg.heroImage,
        };
      });
      updateSet.capabilities = updatedCapabilities;
    }

    // Update architectureShowcase
    if (existing.architectureShowcase?.items && Array.isArray(existing.architectureShowcase.items)) {
      const updatedShowcase = existing.architectureShowcase.items.map((it, idx) => {
        const delImages = Object.values(cfg.deliverablesMap);
        return {
          ...it,
          image: delImages[idx % delImages.length] || cfg.heroImage,
        };
      });
      updateSet['architectureShowcase.items'] = updatedShowcase;
    }

    await collection.updateOne({ slug }, { $set: updateSet });
    console.log(`✓ Applied all inner & outer images to: ${slug}`);
  }

  await mongoose.disconnect();
  console.log('✓ Database update complete!');
}

updateDb().catch(console.error);

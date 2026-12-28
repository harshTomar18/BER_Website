export const MAIN_SERVICE_IMAGE_MAP = {
  'website-designing-development': '/images/services/cards/website-designing-development.jpg',
  'ecommerce-website-development': '/images/services/cards/ecommerce-website-development.jpg',
  'mobile-app-development': '/images/services/cards/mobile-app-development.jpg',
  'custom-software-development': '/images/services/cards/custom-software-development.jpg',
  'digital-marketing': '/images/services/cards/digital-marketing.jpg',
  'branding-graphic-design-services': '/images/services/cards/branding-graphic-design-services.jpg',
  'ai-automation-services': '/images/services/cards/ai-automation-services.jpg',
  'hire-developers': '/images/services/cards/custom-software-development.jpg',
};

export const SUB_SERVICE_IMAGE_MAP = {
  // A. Website Designing & Development
  'custom-nextjs-react-web-development-services': '/images/services/cards/custom-nextjs-react-web-development-services.jpg',
  'wordpress-cms-website-development-services': '/images/services/cards/wordpress-cms-website-development-services.png',
  'ui-ux-web-design-prototyping-services': '/images/services/inner/branding-and-design.jpg',
  'website-redesign-core-web-vitals-speed-optimization': '/images/services/inner/core-web-vitals-and-speed-optimization.jpg',
  'b2b-enterprise-corporate-website-development': '/images/services/inner/headless-cms-and-admin-portals.jpg',

  // B. eCommerce Website Development
  'shopify-store-design-development-services': '/images/services/inner/ecommerce-store.jpg',
  'woocommerce-website-development-services': '/images/services/outer/ecommerce-store.jpg',
  'custom-headless-ecommerce-development': '/images/services/inner/one-click-frictionless-checkout.jpg',
  'b2b-wholesale-ecommerce-portal-development': '/images/services/inner/real-time-inventory-and-erp-sync.jpg',
  'payment-gateway-erp-integration-services': '/images/services/inner/multi-currency-and-secure-payments.jpg',

  // C. Mobile App Development
  'native-ios-android-app-development-services': '/images/services/inner/native-ios-and-android-engineering.jpg',
  'flutter-cross-platform-mobile-app-development': '/images/services/inner/cross-platform-flutter-and-react-native.jpg',
  'on-demand-delivery-booking-app-development': '/images/services/inner/offline-mode-and-local-data-sync.jpg',
  'mobile-app-ui-ux-design-prototyping': '/images/services/inner/push-notifications-and-engagement.jpg',
  'app-maintenance-upgrades-app-store-optimization': '/images/ber_capabilities_mockup.jpg',

  // D. Custom Software Development
  'saas-product-mvp-development-services': '/images/services/inner/role-based-access-control-rbac.jpg',
  'custom-crm-erp-software-development': '/images/services/inner/custom-erp-crm-and-business-portals.jpg',
  'enterprise-cloud-api-integration-services': '/images/services/inner/microservices-and-rest-graphql-apis.jpg',
  'legacy-software-modernization-migration': '/images/services/inner/intelligent-document-and-data-extraction.jpg',
  'dedicated-software-engineering-staff-augmentation': '/images/hero-poster.webp',

  // E. Digital Marketing
  'technical-on-page-seo-services': '/images/services/inner/technical-and-on-page-seo-domination.jpg',
  'local-seo-google-business-profile-management': '/images/services/inner/technical-seo-and-metadata-architecture.jpg',
  'ai-search-generative-engine-optimization-geo-services': '/images/services/inner/digital-marketing.jpg',
  'google-ads-ppc-campaign-management': '/images/services/inner/google-ads-and-high-intent-ppc.jpg',
  'meta-instagram-performance-marketing-services': '/images/services/inner/meta-and-social-performance-ads.jpg',
  'conversion-rate-optimization-cro-services': '/images/services/inner/conversion-rate-optimization-cro.jpg',

  // F. Branding & Graphic Design
  'logo-design-visual-identity-systems': '/images/services/inner/logo-design-and-visual-identity.jpg',
  'brand-guidelines-corporate-style-kits': '/images/services/inner/comprehensive-brand-stylebooks.jpg',
  'fmcg-product-packaging-label-design': '/images/services/outer/branding-and-design.jpg',
  'social-media-ad-creative-design-services': '/images/services/outer/digital-marketing.jpg',
  'corporate-brochures-investor-pitch-deck-design': '/images/services/inner/corporate-stationery-and-print-collateral.jpg',

  // G. AI Automation Services
  'custom-ai-chatbots-voice-agent-development': '/images/services/inner/24-7-conversational-ai-chatbots.jpg',
  'llm-rag-enterprise-knowledge-base-integration': '/images/services/inner/enterprise-rag-and-knowledge-retrieval.jpg',
  'business-workflow-process-automation-services': '/images/services/inner/automated-multi-app-workflows.jpg',
  'ai-lead-qualification-crm-automation': '/images/services/inner/ai-automation-services.jpg',
  'ai-business-intelligence-data-analytics-dashboards': '/images/services/inner/real-time-analytics-and-bi-dashboards.jpg',

  // H. Hire Developers
  'hire-react-nextjs-developers': '/images/services/cards/custom-nextjs-react-web-development-services.jpg',
  'hire-nodejs-backend-developers': '/images/services/inner/microservices-and-rest-graphql-apis.jpg',
  'hire-full-stack-developers': '/images/services/cards/custom-software-development.jpg',
  'hire-mobile-app-developers': '/images/services/inner/cross-platform-flutter-and-react-native.jpg',
  'hire-ai-ml-python-developers': '/images/services/cards/ai-automation-services.jpg',
};

export function resolveMainServiceImage(svc, fallback) {
  if (!svc) return fallback || '/images/services/cards/website-designing-development.jpg';
  const raw = svc.galleryImage || svc.image || svc.heroImage || '';
  if (raw.startsWith('/uploads/') || raw.startsWith('http')) return raw;
  return MAIN_SERVICE_IMAGE_MAP[svc.slug] || fallback || '/images/services/cards/website-designing-development.jpg';
}

export function resolveSubServiceImage(sub, parentSlug) {
  if (!sub) return MAIN_SERVICE_IMAGE_MAP[parentSlug] || '/images/services/cards/website-designing-development.jpg';
  const raw = sub.galleryImage || sub.image || sub.heroImage || '';
  if (raw.startsWith('/uploads/') || raw.startsWith('http')) return raw;
  if (SUB_SERVICE_IMAGE_MAP[sub.slug]) return SUB_SERVICE_IMAGE_MAP[sub.slug];
  return MAIN_SERVICE_IMAGE_MAP[parentSlug] || '/images/services/cards/website-designing-development.jpg';
}

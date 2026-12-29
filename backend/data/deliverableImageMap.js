/**
 * Auto-generated map of normalized deliverable titles -> optimized WebP paths
 * under /images/services/deliverables/ (extracted from BER WEBSITE BANNERS.zip).
 */
export const normalizeDeliverableKey = (title = '') =>
  String(title).toLowerCase().replace(/[^a-z0-9]+/g, '');

export const DELIVERABLE_IMAGE_MAP = {
  'adminsuperconsole': '/images/services/deliverables/admin-super-console.webp',
  'b2binformationarchitecture': '/images/services/deliverables/b2b-information-architecture.webp',
  'bidirectionalerpconnector': '/images/services/deliverables/bi-directional-erp-connector.webp',
  'billingsubscriptionengine': '/images/services/deliverables/billing-subscription-engine.webp',
  'bulkorderingrfqworkflow': '/images/services/deliverables/bulk-ordering-rfq-workflow.webp',
  'cloudinfrastructurecicd': '/images/services/deliverables/cloud-infrastructure-ci-cd.webp',
  'commerceapiwebhookmesh': '/images/services/deliverables/commerce-api-webhook-mesh.webp',
  'corewebvitalsspeedoptimization': '/images/services/deliverables/core-web-vitals-speed-optimization.webp',
  'crmattributionpipeline': '/images/services/deliverables/crm-attribution-pipeline.webp',
  'customcrmsalespipeline': '/images/services/deliverables/custom-crm-sales-pipeline.webp',
  'customos20storefront': '/images/services/deliverables/custom-os-2-0-storefront.webp',
  'customthemeblocklibrary': '/images/services/deliverables/custom-theme-block-library.webp',
  'customwoocommercestorefront': '/images/services/deliverables/custom-woocommerce-storefront.webp',
  'dealerportalpriceengine': '/images/services/deliverables/dealer-portal-price-engine.webp',
  'developerhandoffsystem': '/images/services/deliverables/developer-handoff-system.webp',
  'enterprisegovernancesla': '/images/services/deliverables/enterprise-governance-sla.webp',
  'erptallyledgersync': '/images/services/deliverables/erp-tally-ledger-sync.webp',
  'etlverificationsuite': '/images/services/deliverables/etl-verification-suite.webp',
  'flexiblescalingmodel': '/images/services/deliverables/flexible-scaling-model.webp',
  'headlesscmsapilayer': '/images/services/deliverables/headless-cms-api-layer.webp',
  'headlessnextjsfrontend': '/images/services/deliverables/headless-next-js-frontend.webp',
  'interactivefigmaprototype': '/images/services/deliverables/interactive-figma-prototype.webp',
  'inventorypowarehouseerp': '/images/services/deliverables/inventory-po-warehouse-erp.webp',
  'legacycodeschemaaudit': '/images/services/deliverables/legacy-code-schema-audit.webp',
  'moderncloudapplication': '/images/services/deliverables/modern-cloud-application.webp',
  'multitenantsaascore': '/images/services/deliverables/multi-tenant-saas-core.webp',
  'nextjsssrisrarchitecture': '/images/services/deliverables/next-js-ssr-isr-architecture.webp',
  'observabilitylogging': '/images/services/deliverables/observability-logging.webp',
  'paymentsshippingerpsync': '/images/services/deliverables/payments-shipping-erp-sync.webp',
  'performancevitalsoverhaul': '/images/services/deliverables/performance-vitals-overhaul.webp',
  'prevettedseniortalent': '/images/services/deliverables/pre-vetted-senior-talent.webp',
  'reportingexportsuite': '/images/services/deliverables/reporting-export-suite.webp',
  'resilientpaymentarchitecture': '/images/services/deliverables/resilient-payment-architecture.webp',
  'searchcheckoutengine': '/images/services/deliverables/search-checkout-engine.webp',
  'securityperformancesuite': '/images/services/deliverables/security-performance-suite.webp',
  'seoanalyticstelemetry': '/images/services/deliverables/seo-analytics-telemetry.webp',
  'seoequityprotectionplan': '/images/services/deliverables/seo-equity-protection-plan.webp',
  'seoyoastrankmathsetup': '/images/services/deliverables/seo-yoast-rankmath-setup.webp',
  'shippingnotificationhooks': '/images/services/deliverables/shipping-notification-hooks.webp',
  'shippingtaxpaymentmesh': '/images/services/deliverables/shipping-tax-payment-mesh.webp',
  'speedsecurityhardening': '/images/services/deliverables/speed-security-hardening.webp',
  'sprintprvelocity': '/images/services/deliverables/sprint-pr-velocity.webp',
  'trackingretentionstack': '/images/services/deliverables/tracking-retention-stack.webp',
  'unifiedapimiddlewarelayer': '/images/services/deliverables/unified-api-middleware-layer.webp',
  'uxresearchwireframes': '/images/services/deliverables/ux-research-wireframes.webp',
};

export const resolveDeliverableImage = (title) => {
  if (!title) return '';
  return DELIVERABLE_IMAGE_MAP[normalizeDeliverableKey(title)] || '';
};

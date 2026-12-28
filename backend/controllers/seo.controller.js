import Seo from '../models/Seo.model.js';
import { ApiResponse } from '../utils/apiResponse.js';

// Default SEO configurations for all primary website pages
const DEFAULT_PAGE_SEO = [
  {
    pageKey: 'home',
    pageName: 'Homepage (/)',
    pagePath: '/',
    title: 'Digital Solutions & Enterprise Web Engineering | BER Services',
    description: 'BER Services powers market-leading enterprises, high-growth eCommerce brands, and venture-backed platforms with bespoke technology, sub-second architectures, and measurable commercial results.',
    keywords: ['digital solutions', 'web development company', 'ecommerce solutions', 'enterprise software', 'ai automations', 'ber services'],
    canonicalUrl: 'https://thebermedia.com/',
    robots: 'index, follow',
    status: 'active',
    ogTitle: 'BER Services | Enterprise Digital Engineering & Web Development',
    ogDescription: 'Bespoke web architectures, custom eCommerce stores, mobile apps, and scalable digital platforms engineered for high conversion.',
    ogImage: '/images/hero-poster.webp',
    twitterCard: 'summary_large_image',
  },
  {
    pageKey: 'about',
    pageName: 'About Us (/about-us)',
    pagePath: '/about-us',
    title: 'About Us | Senior Engineering Leadership & Digital Vision | BER Services',
    description: 'Learn about BER Services, our senior engineering architecture principles, culture of rapid iteration, and how we deliver commercial excellence for international clients.',
    keywords: ['about ber services', 'digital transformation agency', 'senior software engineers', 'technology consultancy'],
    canonicalUrl: 'https://thebermedia.com/about-us',
    robots: 'index, follow',
    status: 'active',
    ogTitle: 'About BER Services | Digital Engineering Leadership',
    ogDescription: 'Dedicated senior engineers, custom enterprise architectures, and milestone-guaranteed digital delivery.',
    ogImage: '/images/hero-poster.webp',
    twitterCard: 'summary_large_image',
  },
  {
    pageKey: 'services',
    pageName: 'Services We Provide (/services-we-provide)',
    pagePath: '/services-we-provide',
    title: 'Enterprise Digital Services & Development Capabilities | BER Services',
    description: 'Explore BER Services capabilities: Modern Web Engineering, Headless eCommerce, Native & Cross-Platform Mobile Apps, Custom Cloud ERPs, and 24/7 AI Automation.',
    keywords: ['web development services', 'ecommerce development', 'mobile app engineering', 'cloud software erp', 'ai automation services'],
    canonicalUrl: 'https://thebermedia.com/services-we-provide',
    robots: 'index, follow',
    status: 'active',
    ogTitle: 'Digital Engineering Services & Technical Capabilities | BER Services',
    ogDescription: 'Full-cycle engineering: from requirement blueprinting to live high-scale deployment.',
    ogImage: '/images/hero-poster.webp',
    twitterCard: 'summary_large_image',
  },
  {
    pageKey: 'portfolio',
    pageName: 'Showcase & Case Studies (/portfolio)',
    pagePath: '/portfolio',
    title: 'Client Campaigns, Platforms & Engineering Portfolio | BER Services',
    description: 'Browse commercial case studies and digital deliverables built by BER Services across eCommerce, B2B SaaS, Logistics, and AI platforms.',
    keywords: ['web portfolio', 'case studies', 'ecommerce case study', 'software engineering projects', 'client work showcase'],
    canonicalUrl: 'https://thebermedia.com/portfolio',
    robots: 'index, follow',
    status: 'active',
    ogTitle: 'Work Showcase & Client Deliverables | BER Services',
    ogDescription: 'Explore real-world commercial results, speed benchmarks, and production platforms delivered by our team.',
    ogImage: '/images/hero-poster.webp',
    twitterCard: 'summary_large_image',
  },
  {
    pageKey: 'news',
    pageName: 'News & Articles (/news-and-article)',
    pagePath: '/news-and-article',
    title: 'Technology Insights, Engineering Blogs & Industry News | BER Services',
    description: 'Deep-dive articles on Core Web Vitals, headless architectures, microservices, AI automations, and modern web application scaling from the BER engineering team.',
    keywords: ['technology blog', 'web engineering articles', 'core web vitals guide', 'headless ecommerce insights', 'ber services news'],
    canonicalUrl: 'https://thebermedia.com/news-and-article',
    robots: 'index, follow',
    status: 'active',
    ogTitle: 'Engineering News & Tech Insights | BER Services',
    ogDescription: 'Actionable technology insights written by senior software architects.',
    ogImage: '/images/hero-poster.webp',
    twitterCard: 'summary_large_image',
  },
  {
    pageKey: 'contact',
    pageName: 'Contact Us (/contact-us)',
    pagePath: '/contact-us',
    title: 'Contact Engineering Team & Project Inquiries | BER Services',
    description: 'Connect directly with our solutions architecture team. Rapid 24-hour turnaround, strict bilateral NDA protection, and zero-obligation technical scoping.',
    keywords: ['contact ber services', 'hire web developers', 'request software quote', 'technology consultation'],
    canonicalUrl: 'https://thebermedia.com/contact-us',
    robots: 'index, follow',
    status: 'active',
    ogTitle: 'Connect with BER Solutions Architecture | Direct Engineering Advisory',
    ogDescription: 'Confidential project scoping, estimation, and discovery with our senior architecture lead.',
    ogImage: '/images/hero-poster.webp',
    twitterCard: 'summary_large_image',
  },
  {
    pageKey: 'faq',
    pageName: 'Frequently Asked Questions (/faq)',
    pagePath: '/faq',
    title: 'Frequently Asked Questions & Project Delivery FAQs | BER Services',
    description: 'Find quick answers about our agile sprints, code ownership, security guarantees, milestone delivery, and ongoing support protocols.',
    keywords: ['ber services faq', 'web development questions', 'software agency faq', 'project delivery timelines'],
    canonicalUrl: 'https://thebermedia.com/faq',
    robots: 'index, follow',
    status: 'active',
    ogTitle: 'BER Services FAQ | Answers to Delivery, Security & Pricing',
    ogDescription: 'Common questions answered on our delivery methodology and technical architecture.',
    ogImage: '/images/hero-poster.webp',
    twitterCard: 'summary_large_image',
  },
  {
    pageKey: 'privacy',
    pageName: 'Privacy Policy (/privacy-policy)',
    pagePath: '/privacy-policy',
    title: 'Privacy Policy & Data Security Protocols | BER Services',
    description: 'Review the data protection, confidentiality, and privacy standards upheld by BER Services across all client communications and web properties.',
    keywords: ['privacy policy', 'data security', 'confidentiality policy'],
    canonicalUrl: 'https://thebermedia.com/privacy-policy',
    robots: 'index, follow',
    status: 'active',
    ogTitle: 'Privacy Policy | BER Services',
    ogDescription: 'Our commitment to data protection and client privacy.',
    ogImage: '/images/hero-poster.webp',
    twitterCard: 'summary',
  },
  {
    pageKey: 'terms',
    pageName: 'Terms & Conditions (/terms-and-conditions)',
    pagePath: '/terms-and-conditions',
    title: 'Terms & Conditions of Service | BER Services',
    description: 'Read the standard commercial terms, intellectual property assignment, milestone commitments, and warranties provided by BER Services.',
    keywords: ['terms and conditions', 'terms of service', 'client agreement'],
    canonicalUrl: 'https://thebermedia.com/terms-and-conditions',
    robots: 'index, follow',
    status: 'active',
    ogTitle: 'Terms & Conditions | BER Services',
    ogDescription: 'Commercial guidelines and milestone policies.',
    ogImage: '/images/hero-poster.webp',
    twitterCard: 'summary',
  },
];

/**
 * Automatically seeds default SEO metadata for all pages if not present
 */
export const seedDefaultSeo = async () => {
  try {
    for (const def of DEFAULT_PAGE_SEO) {
      const exists = await Seo.findOne({ pageKey: def.pageKey });
      if (!exists) {
        await Seo.create(def);
        console.log(`🌱 [SEO Seeder] Initialized default SEO for page: "${def.pageKey}".`);
      }
    }
  } catch (err) {
    console.error('Failed to seed default SEO records:', err);
  }
};

/**
 * Public & Admin: Get all configured SEO pages
 * GET /api/v1/seo
 */
export const getAllSeo = async (req, res, next) => {
  try {
    const list = await Seo.find({}).sort({ createdAt: 1 });
    return ApiResponse.success(res, { pages: list }, 'SEO configurations retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

/**
 * Public: Get SEO metadata for a single page by pageKey
 * GET /api/v1/seo/:pageKey
 */
export const getSeoByPage = async (req, res, next) => {
  try {
    const { pageKey } = req.params;
    let seo = await Seo.findOne({ pageKey: pageKey.toLowerCase().trim() });

    // Fallback to home if pageKey not found
    if (!seo) {
      const fallback = DEFAULT_PAGE_SEO.find((d) => d.pageKey === pageKey.toLowerCase().trim());
      if (fallback) {
        seo = fallback;
      } else {
        seo = await Seo.findOne({ pageKey: 'home' });
      }
    }

    return ApiResponse.success(res, { seo }, 'SEO metadata retrieved.');
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Create or update SEO configuration for a page
 * PUT /api/v1/seo/:pageKey
 */
const ALLOWED_SEO_FIELDS = [
  'pageName',
  'pagePath',
  'title',
  'description',
  'keywords',
  'canonicalUrl',
  'robots',
  'status',
  'ogTitle',
  'ogDescription',
  'ogImage',
  'twitterCard',
  'schemaEnabled',
  'schemaMode',
  'customSchema',
];

export const upsertSeo = async (req, res, next) => {
  try {
    const { pageKey } = req.params;
    const updateData = {};
    for (const field of ALLOWED_SEO_FIELDS) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updateData[field] = req.body[field];
      }
    }

    if (updateData.schemaMode === 'custom' && typeof updateData.customSchema === 'string' && updateData.customSchema.trim()) {
      try {
        const parsed = JSON.parse(updateData.customSchema.trim());
        updateData.customSchema = JSON.stringify(parsed, null, 2);
      } catch (parseErr) {
        return ApiResponse.error(
          res,
          `Invalid Custom JSON-LD Schema: ${parseErr.message}`,
          400
        );
      }
    }

    const updated = await Seo.findOneAndUpdate(
      { pageKey: pageKey.toLowerCase().trim() },
      { $set: updateData },
      { new: true, upsert: true, runValidators: true }
    );

    return ApiResponse.success(res, { seo: updated }, `SEO metadata for "${pageKey}" updated successfully.`);
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Upload Social Share OG Image
 * POST /api/v1/seo/upload-image
 */
export const uploadSeoImageHandler = async (req, res, next) => {
  try {
    if (!req.file) {
      return ApiResponse.error(res, 'No image file uploaded.', 400);
    }
    const fileUrl = `/uploads/seo/${req.file.filename}`;
    return ApiResponse.success(
      res,
      { url: fileUrl, filename: req.file.filename },
      'Social share image uploaded successfully.',
      201
    );
  } catch (error) {
    next(error);
  }
};

import { company, services } from '../config/siteConfig.js';
import { getIndustryBySlug, INDUSTRIES_DATA } from '../data/industriesData.js';

const DEFAULT_SITE_URL = 'https://thebermedia.com';

const toAbsoluteUrl = (pathOrUrl, baseOrigin = DEFAULT_SITE_URL) => {
  if (!pathOrUrl) return '';
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const cleanOrigin = (baseOrigin || DEFAULT_SITE_URL).replace(/\/+$/, '');
  const cleanPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${cleanOrigin}${cleanPath}`;
};

const humanizeSlug = (slug = '') =>
  slug
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

const getBaseOrigin = (seo) => {
  if (seo?.canonicalUrl && /^https?:\/\//i.test(seo.canonicalUrl)) {
    try {
      return new URL(seo.canonicalUrl).origin;
    } catch {
      // fall through
    }
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return DEFAULT_SITE_URL;
};

const buildPostalAddress = () => ({
  '@type': 'PostalAddress',
  streetAddress: '6th Floor, Cloud 9 Towers, 5A-62, Sector-1, Vaishali',
  addressLocality: 'Ghaziabad',
  addressRegion: 'UP',
  addressCountry: 'IN',
});

const buildUsPostalAddress = () => ({
  '@type': 'PostalAddress',
  streetAddress: '54 State Street, STE 804#18553',
  addressLocality: 'Albany',
  addressRegion: 'NY',
  postalCode: '12207',
  addressCountry: 'US',
});

const buildSameAs = () => {
  const links = [
    company.socials?.facebook,
    company.socials?.instagram,
    company.socials?.linkedin,
    company.googleBusiness?.url,
  ].filter(Boolean);
  return Array.from(new Set(links));
};

const buildOrganizationNode = (origin) => ({
  '@type': 'Organization',
  '@id': `${origin}/#organization`,
  name: company.name,
  legalName: company.legalName,
  url: origin,
  description: company.tagline,
  email: company.email,
  telephone: company.phone,
  logo: {
    '@type': 'ImageObject',
    url: toAbsoluteUrl('/images/logo.webp', origin),
  },
  address: buildPostalAddress(),
  location: [
    {
      '@type': 'Place',
      name: 'BER Services PVT. LTD. (Corporate Headquarters)',
      address: buildPostalAddress(),
    },
    {
      '@type': 'Place',
      name: 'BER GLOBAL MEDIA INC (US Office)',
      address: buildUsPostalAddress(),
    },
  ],
  contactPoint: [
    {
      '@type': 'ContactPoint',
      telephone: company.phone,
      email: company.email,
      contactType: 'customer service',
      availableLanguage: ['English', 'Hindi'],
    },
  ],
  sameAs: buildSameAs(),
});

const buildWebSiteNode = (origin) => ({
  '@type': 'WebSite',
  '@id': `${origin}/#website`,
  url: origin,
  name: company.name,
  description: company.tagline,
  publisher: { '@id': `${origin}/#organization` },
  inLanguage: 'en',
});

const buildLocalBusinessNode = (origin) => ({
  '@type': 'ProfessionalService',
  '@id': `${origin}/#localbusiness`,
  name: company.googleBusiness?.name || company.legalName,
  url: origin,
  image: toAbsoluteUrl('/images/hero-poster.webp', origin),
  description: company.tagline,
  telephone: company.phone,
  email: company.email,
  priceRange: '$$',
  address: buildPostalAddress(),
  hasMap: company.googleBusiness?.url || undefined,
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      opens: '09:30',
      closes: '18:30',
    },
  ],
  sameAs: buildSameAs(),
  aggregateRating: company.googleBusiness?.rating
    ? {
        '@type': 'AggregateRating',
        ratingValue: String(company.googleBusiness.rating),
        reviewCount: String(company.googleBusiness.reviewsCount || '85').replace(/\D/g, '') || '85',
        bestRating: '5',
        worstRating: '1',
      }
    : undefined,
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Digital & Engineering Services',
    itemListElement: services.map((s) => ({
      '@type': 'Offer',
      itemOffered: {
        '@type': 'Service',
        name: s.title,
        description: s.short,
        url: `${origin}/services/${s.slug}`,
      },
    })),
  },
});

const buildBreadcrumb = (origin, items) => ({
  '@type': 'BreadcrumbList',
  '@id': `${origin}${items[items.length - 1]?.item?.replace(origin, '') || '/'}#breadcrumb`,
  itemListElement: items.map((entry, idx) => ({
    '@type': 'ListItem',
    position: idx + 1,
    name: entry.name,
    item: entry.item,
  })),
});

/**
 * Dynamically generates valid Schema.org JSON-LD @graph tailored to every public route.
 * Avoids duplicating specialized schemas rendered by ServiceDetail, NewsDetail, and FaqSection.
 */
export function buildPageSchema({ pathname = '/', seo = null, docTitle = '', metaDescription = '' }) {
  if (!pathname || pathname.startsWith('/admin')) return null;

  const cleanPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/';
  const origin = getBaseOrigin(seo);
  const canonicalPath = cleanPath.startsWith('/services-we-provide/')
    ? `/services${cleanPath.slice('/services-we-provide'.length)}`
    : cleanPath;
  const pageUrl =
    cleanPath === '/industries' ||
    cleanPath.startsWith('/services/') ||
    cleanPath.startsWith('/services-we-provide/') ||
    cleanPath.startsWith('/industries/') ||
    cleanPath.startsWith('/news-and-article/') ||
    cleanPath.startsWith('/blog/')
      ? `${origin}${canonicalPath}`
      : seo?.canonicalUrl || `${origin}${canonicalPath}`;

  const title = seo?.title || docTitle || `${company.name} | Digital Solutions & Web Development`;
  const description = seo?.description || metaDescription || company.tagline;
  const image = seo?.ogImage ? toAbsoluteUrl(seo.ogImage, origin) : toAbsoluteUrl('/images/hero-poster.webp', origin);
  const keywords = Array.isArray(seo?.keywords) && seo.keywords.length > 0 ? seo.keywords.join(', ') : undefined;

  const graph = [buildOrganizationNode(origin), buildWebSiteNode(origin)];

  // Detail routes with their own dedicated schema (ServiceDetail & NewsDetail):
  // emit only shared Organization + WebSite nodes here to avoid duplicate BreadcrumbList/Service/BlogPosting/FAQPage.
  if (
    cleanPath.startsWith('/services/') ||
    cleanPath.startsWith('/services-we-provide/') ||
    cleanPath.startsWith('/news-and-article/') ||
    cleanPath.startsWith('/blog/')
  ) {
    return {
      '@context': 'https://schema.org',
      '@graph': graph,
    };
  }

  // HOME
  if (cleanPath === '/') {
    graph.push(buildLocalBusinessNode(origin));
    graph.push({
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: title,
      description,
      isPartOf: { '@id': `${origin}/#website` },
      about: { '@id': `${origin}/#organization` },
      primaryImageOfPage: { '@type': 'ImageObject', url: image },
      keywords,
      inLanguage: 'en',
    });
    return { '@context': 'https://schema.org', '@graph': graph };
  }

  // ABOUT
  if (cleanPath === '/about-us') {
    graph.push({
      '@type': 'AboutPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: title,
      description,
      isPartOf: { '@id': `${origin}/#website` },
      mainEntity: { '@id': `${origin}/#organization` },
      primaryImageOfPage: { '@type': 'ImageObject', url: image },
      keywords,
      inLanguage: 'en',
    });
    graph.push(
      buildBreadcrumb(origin, [
        { name: 'Home', item: origin },
        { name: 'About BER', item: pageUrl },
      ])
    );
    return { '@context': 'https://schema.org', '@graph': graph };
  }

  // SERVICES LISTING
  if (cleanPath === '/services' || cleanPath === '/services-we-provide') {
    graph.push({
      '@type': 'CollectionPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: title,
      description,
      isPartOf: { '@id': `${origin}/#website` },
      about: { '@id': `${origin}/#organization` },
      keywords,
      inLanguage: 'en',
      mainEntity: {
        '@type': 'ItemList',
        name: 'BER Services Catalog',
        numberOfItems: services.length,
        itemListElement: services.map((s, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': 'Service',
            name: s.title,
            description: s.short,
            url: `${origin}/services/${s.slug}`,
            provider: { '@id': `${origin}/#organization` },
          },
        })),
      },
    });
    graph.push(
      buildBreadcrumb(origin, [
        { name: 'Home', item: origin },
        { name: 'Services We Provide', item: pageUrl },
      ])
    );
    return { '@context': 'https://schema.org', '@graph': graph };
  }

  // INDUSTRIES LISTING
  if (cleanPath === '/industries') {
    graph.push({
      '@type': 'CollectionPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: title,
      description,
      isPartOf: { '@id': `${origin}/#website` },
      about: { '@id': `${origin}/#organization` },
      keywords,
      inLanguage: 'en',
      mainEntity: {
        '@type': 'ItemList',
        name: 'Industries We Serve',
        numberOfItems: INDUSTRIES_DATA.length,
        itemListElement: INDUSTRIES_DATA.map((ind, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': 'Service',
            name: ind.title,
            description: ind.metaDescription || ind.tagline,
            url: `${origin}/industries/${ind.slug}`,
            provider: { '@id': `${origin}/#organization` },
          },
        })),
      },
    });
    graph.push(
      buildBreadcrumb(origin, [
        { name: 'Home', item: origin },
        { name: 'Industries', item: pageUrl },
      ])
    );
    return { '@context': 'https://schema.org', '@graph': graph };
  }

  // INDUSTRY DETAIL
  if (cleanPath.startsWith('/industries/')) {
    const slug = cleanPath.replace('/industries/', '').split('/')[0];
    const industry = getIndustryBySlug(slug);
    if (industry) {
      graph.push({
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: industry.metaTitle || industry.title,
        description: industry.metaDescription || industry.tagline,
        isPartOf: { '@id': `${origin}/#website` },
        inLanguage: 'en',
      });
      graph.push({
        '@type': 'Service',
        '@id': `${pageUrl}#service`,
        name: industry.title,
        serviceType: industry.shortTitle,
        description: industry.metaDescription || industry.tagline,
        url: pageUrl,
        provider: { '@id': `${origin}/#organization` },
        areaServed: 'Worldwide',
      });
      graph.push(
        buildBreadcrumb(origin, [
          { name: 'Home', item: origin },
          { name: 'Industries', item: `${origin}/industries` },
          { name: industry.shortTitle || industry.title, item: pageUrl },
        ])
      );
      if (Array.isArray(industry.faqs) && industry.faqs.length > 0) {
        graph.push({
          '@type': 'FAQPage',
          '@id': `${pageUrl}#faq`,
          mainEntity: industry.faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: f.a,
            },
          })),
        });
      }
      return { '@context': 'https://schema.org', '@graph': graph };
    }
  }

  // PORTFOLIO / CASE STUDIES
  if (cleanPath === '/portfolio' || cleanPath === '/case-studies') {
    graph.push({
      '@type': 'CollectionPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: title,
      description,
      isPartOf: { '@id': `${origin}/#website` },
      about: { '@id': `${origin}/#organization` },
      primaryImageOfPage: { '@type': 'ImageObject', url: image },
      keywords,
      inLanguage: 'en',
    });
    graph.push(
      buildBreadcrumb(origin, [
        { name: 'Home', item: origin },
        { name: cleanPath === '/case-studies' ? 'Case Studies' : 'Portfolio', item: pageUrl },
      ])
    );
    return { '@context': 'https://schema.org', '@graph': graph };
  }

  // NEWS / BLOG LISTING
  if (cleanPath === '/news-and-article' || cleanPath === '/blog') {
    graph.push({
      '@type': 'Blog',
      '@id': `${pageUrl}#blog`,
      url: pageUrl,
      name: title,
      description,
      publisher: { '@id': `${origin}/#organization` },
      inLanguage: 'en',
    });
    graph.push(
      buildBreadcrumb(origin, [
        { name: 'Home', item: origin },
        { name: 'News & Articles', item: pageUrl },
      ])
    );
    return { '@context': 'https://schema.org', '@graph': graph };
  }

  // CONTACT
  if (cleanPath === '/contact-us') {
    graph.push(buildLocalBusinessNode(origin));
    graph.push({
      '@type': 'ContactPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: title,
      description,
      isPartOf: { '@id': `${origin}/#website` },
      mainEntity: { '@id': `${origin}/#localbusiness` },
      keywords,
      inLanguage: 'en',
    });
    graph.push(
      buildBreadcrumb(origin, [
        { name: 'Home', item: origin },
        { name: 'Contact Us', item: pageUrl },
      ])
    );
    return { '@context': 'https://schema.org', '@graph': graph };
  }

  // FAQ (FaqSection already emits the dynamic FAQPage JSON-LD; avoid duplicate FAQPage here)
  if (cleanPath === '/faq') {
    graph.push({
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: title,
      description,
      isPartOf: { '@id': `${origin}/#website` },
      about: { '@id': `${origin}/#organization` },
      keywords,
      inLanguage: 'en',
    });
    graph.push(
      buildBreadcrumb(origin, [
        { name: 'Home', item: origin },
        { name: 'FAQ', item: pageUrl },
      ])
    );
    return { '@context': 'https://schema.org', '@graph': graph };
  }

  // LEGAL PAGES
  if (
    cleanPath === '/privacy-policy' ||
    cleanPath === '/privacy' ||
    cleanPath === '/terms-conditions' ||
    cleanPath === '/terms-and-conditions' ||
    cleanPath === '/terms'
  ) {
    const label = cleanPath.startsWith('/privacy') ? 'Privacy Policy' : 'Terms & Conditions';
    graph.push({
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: title,
      description,
      isPartOf: { '@id': `${origin}/#website` },
      publisher: { '@id': `${origin}/#organization` },
      inLanguage: 'en',
    });
    graph.push(
      buildBreadcrumb(origin, [
        { name: 'Home', item: origin },
        { name: label, item: pageUrl },
      ])
    );
    return { '@context': 'https://schema.org', '@graph': graph };
  }

  // DEFAULT FALLBACK FOR ANY OTHER PUBLIC ROUTE
  const segments = cleanPath.split('/').filter(Boolean);
  const crumbs = [{ name: 'Home', item: origin }];
  let acc = origin;
  for (const seg of segments) {
    acc += `/${seg}`;
    crumbs.push({ name: humanizeSlug(seg), item: acc });
  }

  graph.push({
    '@type': 'WebPage',
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    name: title,
    description,
    isPartOf: { '@id': `${origin}/#website` },
    about: { '@id': `${origin}/#organization` },
    inLanguage: 'en',
  });
  if (crumbs.length > 1) {
    graph.push(buildBreadcrumb(origin, crumbs));
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

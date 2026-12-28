export const ALL_PERMISSIONS = [
  'overview',
  'leads',
  'hero',
  'about',
  'services',
  'showcase',
  'portfolio',
  'festive',
  'blogs',
  'categories',
  'faqs',
  'seo',
  'sitemap',
  'scripts',
  'users',
];

export const PERMISSION_GROUPS = [
  {
    id: 'general',
    label: 'General',
    items: [
      { key: 'overview', label: 'Executive Overview', desc: 'View main admin dashboard metrics' },
      { key: 'leads', label: 'Client Inquiries', desc: 'View, update status, and delete leads' },
    ],
  },
  {
    id: 'landing',
    label: 'Landing Page',
    items: [
      { key: 'hero', label: 'Home Hero Section', desc: 'Edit hero headline, media, CTAs, and stats' },
      { key: 'about', label: 'About BER Manager', desc: 'Manage About page and section content' },
      { key: 'services', label: 'Services & Tabs Manager', desc: 'Add, edit, or remove services and sub-services' },
      { key: 'showcase', label: 'Clients & Showcase', desc: 'Manage client logos and showcase highlights' },
      { key: 'portfolio', label: 'Portfolio & Projects', desc: 'Manage portfolio items and case studies' },
      { key: 'festive', label: 'Festive & Seasonal', desc: 'Control festive themes, banners, and popups' },
    ],
  },
  {
    id: 'content',
    label: 'Content & Blog',
    items: [
      { key: 'blogs', label: 'Articles & Content Hub', desc: 'Create, edit, publish, and delete blog posts' },
      { key: 'categories', label: 'Taxonomy & Categories', desc: 'Manage article categories and taxonomy' },
      { key: 'faqs', label: 'FAQ Manager', desc: 'Add, edit, reorder, and delete FAQs' },
    ],
  },
  {
    id: 'seo-group',
    label: 'SEO & Tracking',
    items: [
      { key: 'seo', label: 'Google SEO & Schema', desc: 'Edit meta tags, OG cards, and JSON-LD schema' },
      { key: 'sitemap', label: 'XML Sitemap & Index', desc: 'Manage sitemap URLs, priority, and syncing' },
      { key: 'scripts', label: 'Tracking & GTM Scripts', desc: 'Manage GTM, GA4, Meta Pixel, and custom scripts' },
    ],
  },
  {
    id: 'admin',
    label: 'Administration',
    items: [
      { key: 'users', label: 'Users & Access (RBAC)', desc: 'Create users, assign roles, and manage permissions' },
    ],
  },
];

export const ROLE_PRESETS = {
  superadmin: [...ALL_PERMISSIONS],
  admin: ALL_PERMISSIONS.filter((p) => p !== 'users'),
  editor: ['overview', 'hero', 'about', 'services', 'showcase', 'portfolio', 'festive', 'blogs', 'categories', 'faqs'],
  seo_manager: ['overview', 'seo', 'sitemap', 'scripts', 'blogs', 'faqs'],
  lead_manager: ['overview', 'leads'],
  custom: [],
};

export const sanitizePermissions = (permissions = []) => {
  if (!Array.isArray(permissions)) return [];
  const validSet = new Set(ALL_PERMISSIONS);
  return Array.from(new Set(permissions.filter((p) => typeof p === 'string' && validSet.has(p))));
};

export const hasAdminPermission = (admin, required) => {
  if (!admin) return false;
  if (admin.role === 'superadmin') return true;
  const userPerms = Array.isArray(admin.permissions) ? admin.permissions : [];
  if (Array.isArray(required)) {
    return required.some((p) => userPerms.includes(p));
  }
  return userPerms.includes(required);
};

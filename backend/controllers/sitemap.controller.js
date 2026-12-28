import fs from 'fs';
import path from 'path';
import Sitemap from '../models/Sitemap.model.js';
import Service from '../models/Service.model.js';
import SubService from '../models/SubService.model.js';
import Blog from '../models/Blog.model.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import Seo from '../models/Seo.model.js';
import ApiResponse from '../utils/apiResponse.js';

export const writeSitemapToDisk = (xml) => {
  try {
    const candidates = [
      path.resolve(process.cwd(), 'public', 'sitemap.xml'),
      path.resolve(process.cwd(), 'dist', 'sitemap.xml'),
      path.resolve(process.cwd(), '..', 'public', 'sitemap.xml'),
      path.resolve(process.cwd(), '..', 'dist', 'sitemap.xml'),
      '/var/www/thebermedia/dist/sitemap.xml',
      '/var/www/thebermedia/public/sitemap.xml',
    ];

    for (const target of candidates) {
      try {
        const dir = path.dirname(target);
        if (fs.existsSync(dir)) {
          fs.writeFileSync(target, xml, 'utf8');
        }
      } catch (_) {}
    }
  } catch (err) {
    console.warn('[Sitemap] Notice writing to disk:', err?.message || err);
  }
};

export const DEFAULT_CORE_ROUTES = [
  { loc: '/', title: 'Homepage', category: 'core', priority: 1.0, changefreq: 'weekly', isIncluded: true },
  { loc: '/about-us', title: 'About Us', category: 'core', priority: 0.8, changefreq: 'monthly', isIncluded: true },
  { loc: '/services-we-provide', title: 'Services We Provide', category: 'core', priority: 0.9, changefreq: 'weekly', isIncluded: true },
  { loc: '/portfolio', title: 'Showcase & Portfolio', category: 'core', priority: 0.9, changefreq: 'weekly', isIncluded: true },
  { loc: '/news-and-article', title: 'News & Tech Insights', category: 'core', priority: 0.9, changefreq: 'daily', isIncluded: true },
  { loc: '/contact-us', title: 'Contact Solutions Architecture', category: 'core', priority: 0.8, changefreq: 'monthly', isIncluded: true },
  { loc: '/faq', title: 'Frequently Asked Questions', category: 'core', priority: 0.7, changefreq: 'monthly', isIncluded: true },
  { loc: '/terms-and-conditions', title: 'Terms & Conditions', category: 'core', priority: 0.4, changefreq: 'yearly', isIncluded: true },
  { loc: '/privacy-policy', title: 'Privacy Policy', category: 'core', priority: 0.4, changefreq: 'yearly', isIncluded: true },
];

/**
 * Auto-discovery sync: scans core pages, active services, and published articles
 * Populates new URLs into Sitemap without overwriting admin's existing customization.
 */
export const syncDynamicSitemap = async () => {
  try {
    // 1. Sync Core Routes
    for (const core of DEFAULT_CORE_ROUTES) {
      const exists = await Sitemap.findOne({ loc: core.loc });
      if (!exists) {
        await Sitemap.create({
          ...core,
          isCustom: false,
        });
      }
    }

    // 2. Sync Active Services
    const activeServices = await Service.find({ isActive: { $ne: false } }).select('slug header title updatedAt');
    for (const srv of activeServices) {
      if (!srv.slug) continue;
      const srvPath = `/services-we-provide/${srv.slug}`;
      const srvTitle = srv.header?.title || srv.title || `Service: ${srv.slug}`;
      const exists = await Sitemap.findOne({ loc: srvPath });
      if (!exists) {
        await Sitemap.create({
          loc: srvPath,
          title: srvTitle,
          category: 'service',
          priority: 0.8,
          changefreq: 'weekly',
          isIncluded: true,
          lastmod: srv.updatedAt || new Date(),
          isCustom: false,
        });
      }
    }

    // 2.5 Sync Active Sub-Services
    const activeSubServices = await SubService.find({ isActive: { $ne: false } }).select('parentSlug slug title updatedAt');
    for (const sub of activeSubServices) {
      if (!sub.parentSlug || !sub.slug) continue;
      const subPath = `/services-we-provide/${sub.parentSlug}/${sub.slug}`;
      const exists = await Sitemap.findOne({ loc: subPath });
      if (!exists) {
        await Sitemap.create({
          loc: subPath,
          title: sub.title || `Service: ${sub.slug}`,
          category: 'service',
          priority: 0.85,
          changefreq: 'weekly',
          isIncluded: true,
          lastmod: sub.updatedAt || new Date(),
          isCustom: false,
        });
      }
    }

    // 3. Sync Published Blogs
    const publishedBlogs = await Blog.find({ status: 'published' }).select('slug title updatedAt publishedAt');
    for (const blog of publishedBlogs) {
      if (!blog.slug) continue;
      const blogPath = `/news-and-article/${blog.slug}`;
      const exists = await Sitemap.findOne({ loc: blogPath });
      if (!exists) {
        await Sitemap.create({
          loc: blogPath,
          title: `Article: ${blog.title}`,
          category: 'blog',
          priority: 0.8,
          changefreq: 'weekly',
          isIncluded: true,
          lastmod: blog.updatedAt || blog.publishedAt || new Date(),
          isCustom: false,
        });
      }
    }
  } catch (err) {
    console.error('Sitemap sync notice:', err?.message || err);
  }
};

/**
 * Seeder to run during server startup
 */
export const seedDefaultSitemap = async () => {
  await syncDynamicSitemap();
  try {
    const baseUrl = (process.env.CLIENT_URL || 'https://thebermedia.com').replace(/\/+$/, '');
    const entries = await Sitemap.find({ isIncluded: true }).sort({ priority: -1, loc: 1 });
    const noindexPages = await Seo.find({ robots: /noindex/i }).select('pagePath');
    const noindexPaths = new Set(noindexPages.map((p) => p.pagePath));
    const validUrls = entries.filter((e) => !noindexPaths.has(e.loc));
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${validUrls
  .map(
    (item) => `  <url>
    <loc>${baseUrl}${item.loc}</loc>
    <lastmod>${(item.lastmod || new Date()).toISOString().slice(0, 10)}</lastmod>
    <changefreq>${item.changefreq || 'weekly'}</changefreq>
    <priority>${Number(item.priority || 0.8).toFixed(1)}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;
    writeSitemapToDisk(xml);
  } catch (e) {
    console.warn('[Sitemap Seeder] Notice generating initial xml file:', e?.message || e);
  }
  console.log('🌱 [Sitemap Seeder] Dynamic XML Sitemap synchronization complete.');
};

/**
 * Public & Search Engine Crawler: Dynamic XML Sitemap Endpoint
 * GET /sitemap.xml
 */
export const generateSitemapXml = async (req, res, next) => {
  try {
    const baseUrl = (process.env.CLIENT_URL || 'https://thebermedia.com').replace(/\/+$/, '');

    // Auto sync any newly published blogs or services on the fly
    await syncDynamicSitemap();

    // Query all entries designated for indexing
    const entries = await Sitemap.find({ isIncluded: true }).sort({ priority: -1, loc: 1 });

    // Optional cross-check with Seo configurations to respect noindex
    const noindexPages = await Seo.find({ robots: /noindex/i }).select('pagePath');
    const noindexPaths = new Set(noindexPages.map((p) => p.pagePath));

    const validUrls = entries.filter((e) => !noindexPaths.has(e.loc));

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${validUrls
  .map(
    (item) => `  <url>
    <loc>${baseUrl}${item.loc}</loc>
    <lastmod>${(item.lastmod || new Date()).toISOString().slice(0, 10)}</lastmod>
    <changefreq>${item.changefreq || 'weekly'}</changefreq>
    <priority>${Number(item.priority || 0.8).toFixed(1)}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

    res.header('Content-Type', 'application/xml; charset=utf-8');
    res.header('Cache-Control', 'public, max-age=1800, s-maxage=1800');
    writeSitemapToDisk(xml);
    return res.status(200).send(xml);
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Get all sitemap entries with metadata and filtering
 * GET /api/v1/sitemap/admin
 */
export const getAdminSitemapList = async (req, res, next) => {
  try {
    // Ensure dynamic entities (new blogs/services) are refreshed
    await syncDynamicSitemap();

    const { category, search } = req.query;
    const query = {};

    if (category && category !== 'all') {
      query.category = category.toLowerCase().trim();
    }

    if (search) {
      const q = escapeRegex(search);
      query.$or = [{ loc: { $regex: q, $options: 'i' } }, { title: { $regex: q, $options: 'i' } }];
    }

    const entries = await Sitemap.find(query).sort({ isIncluded: -1, priority: -1, loc: 1 });

    const totalCount = await Sitemap.countDocuments({});
    const includedCount = await Sitemap.countDocuments({ isIncluded: true });
    const excludedCount = await Sitemap.countDocuments({ isIncluded: false });

    return ApiResponse.success(
      res,
      {
        entries,
        stats: {
          totalCount,
          includedCount,
          excludedCount,
          sitemapUrl: `${process.env.CLIENT_URL || 'https://thebermedia.com'}/sitemap.xml`,
        },
      },
      'Sitemap entries retrieved successfully.'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Update a Sitemap Entry (Priority, ChangeFreq, isIncluded, Title)
 * PUT /api/v1/sitemap/:id
 */
export const updateSitemapEntry = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { priority, changefreq, isIncluded, title } = req.body;

    const updateData = {};
    if (typeof priority === 'number') updateData.priority = Math.min(1.0, Math.max(0.1, priority));
    if (changefreq) updateData.changefreq = changefreq;
    if (typeof isIncluded === 'boolean') updateData.isIncluded = isIncluded;
    if (title) updateData.title = title.trim();
    updateData.lastmod = new Date();

    const updated = await Sitemap.findByIdAndUpdate(id, { $set: updateData }, { new: true, runValidators: true });

    if (!updated) {
      return ApiResponse.error(res, 'Sitemap entry not found.', 404);
    }

    return ApiResponse.success(res, { entry: updated }, 'Sitemap entry updated successfully.');
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Add a Custom Sitemap URL
 * POST /api/v1/sitemap/custom
 */
export const createCustomSitemapEntry = async (req, res, next) => {
  try {
    let { loc, title, priority, changefreq } = req.body;

    if (!loc) {
      return ApiResponse.error(res, 'URL location path is required.', 400);
    }

    loc = loc.trim();
    if (!loc.startsWith('/')) {
      loc = `/${loc}`;
    }

    const exists = await Sitemap.findOne({ loc });
    if (exists) {
      return ApiResponse.error(res, `URL path "${loc}" is already present in the sitemap.`, 409);
    }

    const entry = await Sitemap.create({
      loc,
      title: title?.trim() || loc,
      category: 'custom',
      priority: typeof priority === 'number' ? Math.min(1.0, Math.max(0.1, priority)) : 0.7,
      changefreq: changefreq || 'monthly',
      isIncluded: true,
      lastmod: new Date(),
      isCustom: true,
    });

    return ApiResponse.success(res, { entry }, 'Custom sitemap URL added successfully.', 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Delete a Custom Sitemap Entry
 * DELETE /api/v1/sitemap/:id
 */
export const deleteCustomSitemapEntry = async (req, res, next) => {
  try {
    const { id } = req.params;
    const entry = await Sitemap.findById(id);

    if (!entry) {
      return ApiResponse.error(res, 'Sitemap entry not found.', 404);
    }

    if (!entry.isCustom) {
      return ApiResponse.error(res, 'Core system pages cannot be deleted; you can toggle them to Excluded instead.', 400);
    }

    await Sitemap.findByIdAndDelete(id);
    return ApiResponse.success(res, { deletedId: id }, 'Custom sitemap URL deleted.');
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Force Trigger Full Dynamic Sync
 * POST /api/v1/sitemap/sync
 */
export const triggerSitemapSync = async (req, res, next) => {
  try {
    await syncDynamicSitemap();
    const count = await Sitemap.countDocuments();
    return ApiResponse.success(res, { total: count }, 'Sitemap dynamically synchronized with all latest content.');
  } catch (error) {
    next(error);
  }
};

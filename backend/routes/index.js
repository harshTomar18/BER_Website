import { Router } from 'express';
import contactRoutes from './contact.routes.js';
import healthRoutes from './health.routes.js';
import authRoutes from './auth.routes.js';
import blogRoutes from './blog.routes.js';
import heroRoutes from './hero.routes.js';
import aboutRoutes from './about.routes.js';
import serviceRoutes from './service.routes.js';
import showcaseRoutes from './showcase.routes.js';
import faqRoutes from './faq.routes.js';
import seoRoutes from './seo.routes.js';
import portfolioRoutes from './portfolio.routes.js';
import sitemapRoutes from './sitemap.routes.js';
import scriptRoutes from './script.routes.js';
import festiveRoutes from './festive.routes.js';
import userRoutes from './user.routes.js';

const apiRouter = Router();

// Version 1 API routes
apiRouter.use('/auth', authRoutes);
apiRouter.use('/users', userRoutes);
apiRouter.use('/contact', contactRoutes);
apiRouter.use('/health', healthRoutes);
apiRouter.use('/blogs', blogRoutes);
apiRouter.use('/hero', heroRoutes);
apiRouter.use('/about', aboutRoutes);
apiRouter.use('/services', serviceRoutes);
apiRouter.use('/showcase', showcaseRoutes);
apiRouter.use('/faqs', faqRoutes);
apiRouter.use('/seo', seoRoutes);
apiRouter.use('/portfolio', portfolioRoutes);
apiRouter.use('/sitemap', sitemapRoutes);
apiRouter.use('/scripts', scriptRoutes);
apiRouter.use('/festive', festiveRoutes);

export default apiRouter;

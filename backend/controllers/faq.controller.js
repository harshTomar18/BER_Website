import Faq from '../models/Faq.model.js';
import { apiResponse } from '../utils/apiResponse.js';
import { escapeRegex } from '../utils/escapeRegex.js';

// Default FAQs categorized by page
export const DEFAULT_PAGE_FAQS = {
  home: [
    {
      question: 'What digital solutions and engineering services does BER Services provide?',
      answer:
        'We provide comprehensive end-to-end digital solutions, including bespoke website development, high-performance eCommerce platforms, cross-platform mobile apps (iOS & Android), custom CRM/ERP architectures, AI workflow automation, and search engine optimization (SEO).',
      category: 'General',
      page: 'home',
      order: 1,
      isActive: true,
      isLandingFeatured: true,
    },
    {
      question: 'How long does a typical digital or web project take from kickoff to launch?',
      answer:
        'A standard corporate or brand website typically takes 2–4 weeks from UX blueprinting to deployment. Larger bespoke web applications, enterprise portals, or multi-vendor eCommerce platforms generally range between 6–12 weeks, governed by an agile milestone schedule.',
      category: 'Process & Timelines',
      page: 'home',
      order: 2,
      isActive: true,
      isLandingFeatured: false,
    },
    {
      question: 'Do you provide dedicated maintenance, SLA security & technical support after launch?',
      answer:
        'Yes, absolutely. We offer 24/7 proactive maintenance, speed optimization, regular security patching, SSL management, automated cloud backups, and dedicated monthly retainers to ensure your system operates without downtime.',
      category: 'Support & SLA',
      page: 'home',
      order: 3,
      isActive: true,
      isLandingFeatured: false,
    },
    {
      question: 'Will my website and application be fully responsive and SEO-ready from day one?',
      answer:
        'Yes. Every platform engineered at BER Services is mobile-first, passes Core Web Vitals with 90+ Lighthouse benchmark scores, includes semantic HTML5 structure, schema structured data, OpenGraph tags, and canonical SEO configurations.',
      category: 'Technical & SEO',
      page: 'home',
      order: 4,
      isActive: true,
      isLandingFeatured: false,
    },
  ],
  about: [
    {
      question: 'Where is BER Services headquartered and who leads the engineering teams?',
      answer:
        'BER Services is headquartered at 6th Floor, Cloud 9 Towers, Sector-1, Vaishali, Ghaziabad (Delhi NCR). Our engineering organization is directed by senior full-stack architects with extensive enterprise shipping experience across global markets.',
      category: 'About BER',
      page: 'about',
      order: 1,
      isActive: true,
      isLandingFeatured: false,
    },
    {
      question: "What is BER Services' core engineering philosophy and quality benchmark?",
      answer:
        'We architect systems for high availability, zero bloat, streamlined architecture, and measurable business ROI. Every release goes through automated regression suites, Core Web Vitals benchmarks, and OWASP security audits.',
      category: 'Philosophy',
      page: 'about',
      order: 2,
      isActive: true,
      isLandingFeatured: false,
    },
    {
      question: 'What scale of clients and enterprises do you partner with?',
      answer:
        'We partner with venture-backed high-growth startups, mid-market enterprises, and established global brands seeking modern digital infrastructure, resilient cloud systems, and reliable delivery velocity.',
      category: 'Partnerships',
      page: 'about',
      order: 3,
      isActive: true,
      isLandingFeatured: false,
    },
    {
      question: 'Are all development, design, and DevOps capabilities handled in-house?',
      answer:
        'Yes, 100%. All UI/UX designers, frontend engineers, backend architects, and cloud infrastructure specialists are dedicated in-house team members, ensuring uncompromised code quality and strict NDA compliance.',
      category: 'Team & Operations',
      page: 'about',
      order: 4,
      isActive: true,
      isLandingFeatured: false,
    },
  ],
  services: [
    {
      question: 'Which modern technology stacks and cloud frameworks do you build with?',
      answer:
        'We specialize in React, Next.js, Node.js, Python, PostgreSQL, MongoDB, AWS, Flutter, Tailwind CSS, Redis, and modern headless CMS platforms, choosing the optimal stack for scalability, security, and speed.',
      category: 'Technology',
      page: 'services',
      order: 1,
      isActive: true,
      isLandingFeatured: false,
    },
    {
      question: 'Do you develop cross-platform mobile apps for both iOS and Android?',
      answer:
        'Yes. We engineer high-performance cross-platform applications using Flutter and React Native, as well as native iOS/Android applications with offline sync, biometrics, and push notification infrastructure.',
      category: 'Mobile Apps',
      page: 'services',
      order: 2,
      isActive: true,
      isLandingFeatured: false,
    },
    {
      question: 'Can you integrate custom AI workflow automations and LLM solutions into our systems?',
      answer:
        'Yes. We architect proprietary RAG chatbots, automated data processing pipelines, predictive business logic, and custom OpenAI, Anthropic, or Gemini API integrations to streamline enterprise workflows.',
      category: 'AI & Automation',
      page: 'services',
      order: 3,
      isActive: true,
      isLandingFeatured: false,
    },
    {
      question: 'How do you handle custom enterprise integrations with existing ERPs or CRMs?',
      answer:
        'We build secure RESTful and GraphQL middleware bridging Salesforce, SAP, HubSpot, Zoho, or proprietary internal databases with modern frontends, ensuring atomic transactions and zero data loss.',
      category: 'Integrations',
      page: 'services',
      order: 4,
      isActive: true,
      isLandingFeatured: false,
    },
  ],
  portfolio: [
    {
      question: 'Are all projects showcased in your portfolio custom built from scratch?',
      answer:
        'Yes. Every case study and portfolio platform is custom engineered to solve specific operational challenges, brand aesthetics, and business conversion goals for each enterprise client.',
      category: 'Custom Engineering',
      page: 'portfolio',
      order: 1,
      isActive: true,
      isLandingFeatured: false,
    },
    {
      question: 'Can you provide references, live demos, or client case studies upon request?',
      answer:
        'Certainly. We can arrange live walkthroughs of production platforms and provide references from enterprise stakeholders upon mutual NDA execution and request.',
      category: 'Case Studies',
      page: 'portfolio',
      order: 2,
      isActive: true,
      isLandingFeatured: false,
    },
    {
      question: 'How do you guarantee code security, compliance, and IP ownership transfer?',
      answer:
        'Upon final milestone settlement, 100% intellectual property (IP), source code repositories, and cloud deployment rights are transferred directly to your organization with full documentation.',
      category: 'IP & Security',
      page: 'portfolio',
      order: 3,
      isActive: true,
      isLandingFeatured: false,
    },
    {
      question: 'What measurable commercial ROI and performance benchmarks do your clients achieve?',
      answer:
        'Our clients consistently see an average of 3.4x conversion uplift, 90+ Lighthouse performance scores, streamlined mobile UX, and 99.98% platform reliability under peak traffic.',
      category: 'Impact & ROI',
      page: 'portfolio',
      order: 4,
      isActive: true,
      isLandingFeatured: false,
    },
  ],
  news: [
    {
      question: 'What topics and industry trends are covered in BER Knowledge & Insights?',
      answer:
        'We publish in-depth technical articles covering modern web architecture, headless commerce, Core Web Vitals optimization, AI engineering, and scalable cloud infrastructure.',
      category: 'Content Scope',
      page: 'news',
      order: 1,
      isActive: true,
      isLandingFeatured: false,
    },
    {
      question: 'How frequently does your engineering team publish technical case studies?',
      answer:
        'Our technical team and solutions architects publish new case studies, benchmark teardowns, and technology insights on a regular bi-weekly cadence.',
      category: 'Publication',
      page: 'news',
      order: 2,
      isActive: true,
      isLandingFeatured: false,
    },
    {
      question: 'Can external technology leaders contribute guest perspectives or interviews?',
      answer:
        'Yes. We welcome technical contributions from technology leaders and engineering directors. You can submit editorial inquiries through our contact desk.',
      category: 'Contributions',
      page: 'news',
      order: 3,
      isActive: true,
      isLandingFeatured: false,
    },
  ],
  contact: [
    {
      question: 'What is your typical response time when we submit an inquiry?',
      answer:
        'Our engineering solutions team reviews all inquiries and responds with initial technical insights within 2 to 4 business hours.',
      category: 'Response Time',
      page: 'contact',
      order: 1,
      isActive: true,
      isLandingFeatured: false,
    },
    {
      question: 'Is the initial discovery consultation and architecture blueprint free of cost?',
      answer:
        'Yes, 100% complimentary. We provide a 30-minute discovery call and preliminary technical recommendations without any financial obligation.',
      category: 'Discovery',
      page: 'contact',
      order: 2,
      isActive: true,
      isLandingFeatured: false,
    },
    {
      question: 'Do you sign a mutual Non-Disclosure Agreement (NDA) before discussing project details?',
      answer:
        'Yes. We routinely execute mutual NDAs prior to reviewing proprietary blueprints, data workflows, or strategic product roadmaps.',
      category: 'Confidentiality',
      page: 'contact',
      order: 3,
      isActive: true,
      isLandingFeatured: false,
    },
    {
      question: 'Can we schedule an in-person discovery meeting at your Delhi NCR headquarters?',
      answer:
        'Absolutely. Our corporate office at Cloud 9 Towers, Vaishali, Ghaziabad is open for planned discovery sessions and technical roadmap workshops.',
      category: 'In-Person Meetings',
      page: 'contact',
      order: 4,
      isActive: true,
      isLandingFeatured: false,
    },
  ],
  general: [
    {
      question: 'How does the engagement, consultation, and milestone billing process work?',
      answer:
        'We operate on transparent fixed-price or agile sprint milestones (e.g., 30% kickoff, 40% beta delivery, 30% launch) tied to verifiable deliverables upon agreement confirmation.',
      category: 'Billing & Pricing',
      page: 'general',
      order: 1,
      isActive: true,
      isLandingFeatured: false,
    },
    {
      question: 'Can you modernize or rebuild our existing platform without losing SEO rankings or customer data?',
      answer:
        'Yes. We specialize in zero-downtime platform migrations, ensuring all existing SEO rankings and customer databases are 100% preserved using 301 mappings and database replication.',
      category: 'Technical & SEO',
      page: 'general',
      order: 2,
      isActive: true,
      isLandingFeatured: false,
    },
    {
      question: 'Do you provide end-to-end cloud hosting setup, domain configuration, and SSL provisioning?',
      answer:
        'Yes. We configure production hosting on AWS, Vercel, Hostinger, or your private cloud, including Cloudflare DNS, CDN edge caching, and automated SSL renewals.',
      category: 'Support & SLA',
      page: 'general',
      order: 3,
      isActive: true,
      isLandingFeatured: false,
    },
  ],
};

/**
 * Seed default FAQs if collection or specific pages are empty
 */
export const seedDefaultFaqs = async () => {
  try {
    // 1. Migrate any existing FAQs missing the page attribute to 'home'
    await Faq.updateMany({ page: { $exists: false } }, { $set: { page: 'home' } });
    await Faq.updateMany({ page: null }, { $set: { page: 'home' } });

    // 2. For each key in DEFAULT_PAGE_FAQS, ensure page has at least some FAQs
    for (const [pageKey, pageFaqs] of Object.entries(DEFAULT_PAGE_FAQS)) {
      const pageCount = await Faq.countDocuments({ page: pageKey });
      if (pageCount === 0) {
        await Faq.insertMany(pageFaqs);
        console.log(`🌱 [Seeder] Seeded default FAQs for page: "${pageKey}".`);
      }
    }
  } catch (err) {
    console.error('Error seeding default FAQs:', err);
  }
};

/**
 * Public: Get active FAQs
 * GET /api/v1/faqs
 * Query Params:
 *  - page: string (e.g. 'home', 'about', 'services', 'portfolio', 'news', 'contact', 'general', 'all')
 *  - landing: boolean (if true, returns ONLY 1 FAQ - the featured one)
 *  - limit: number
 *  - category: string
 *  - search: string
 */
export const getPublicFaqs = async (req, res) => {
  try {
    const { landing, limit, category, search, page } = req.query;

    const conditions = [{ isActive: true }];

    // If a specific page is requested
    if (page && page.toLowerCase() !== 'all') {
      const p = page.toLowerCase().trim();
      // Match the specific page OR 'all' (universal FAQs)
      conditions.push({
        $or: [{ page: p }, { page: 'all' }],
      });
    }

    if (category && category !== 'ALL' && category !== 'All') {
      conditions.push({ category: category.trim() });
    }

    if (search && search.trim()) {
      const reg = new RegExp(escapeRegex(search), 'i');
      conditions.push({
        $or: [{ question: reg }, { answer: reg }, { category: reg }],
      });
    }

    const filter = conditions.length > 1 ? { $and: conditions } : conditions[0];

    // If requested for Landing page, return ONLY ONE (1) FAQ
    if (landing === 'true' || landing === '1') {
      let featuredFaq = await Faq.findOne({
        ...filter,
        isLandingFeatured: true,
      }).lean();

      if (!featuredFaq) {
        featuredFaq = await Faq.findOne(filter).sort({ order: 1, createdAt: 1 }).lean();
      }

      const faqs = featuredFaq ? [featuredFaq] : [];
      return apiResponse.success(res, { faqs, isLanding: true, total: faqs.length });
    }

    let query = Faq.find(filter).sort({ order: 1, createdAt: 1 });

    if (limit && parseInt(limit, 10) > 0) {
      query = query.limit(parseInt(limit, 10));
    }

    const faqs = await query.lean();
    return apiResponse.success(res, { faqs, total: faqs.length });
  } catch (err) {
    console.error('Error in getPublicFaqs:', err);
    return apiResponse.error(res, 'Failed to fetch FAQs', 500);
  }
};

/**
 * Admin: Get all FAQs (Protected)
 * GET /api/v1/faqs/admin
 * Query Params:
 *  - page: string (optional, e.g. 'home', 'about', 'services', etc.)
 */
export const getAdminFaqs = async (req, res) => {
  try {
    const { page } = req.query;
    const filter = {};
    if (page && page.toLowerCase() !== 'all') {
      filter.page = page.toLowerCase().trim();
    }

    const faqs = await Faq.find(filter).sort({ order: 1, createdAt: 1 }).lean();
    return apiResponse.success(res, { faqs, total: faqs.length });
  } catch (err) {
    console.error('Error in getAdminFaqs:', err);
    return apiResponse.error(res, 'Failed to fetch admin FAQs', 500);
  }
};

/**
 * Admin: Create a new FAQ (Protected)
 * POST /api/v1/faqs/admin
 */
export const createFaq = async (req, res) => {
  try {
    const { question, answer, category, order, isActive, isLandingFeatured, page } = req.body;

    if (!question || !question.trim()) {
      return apiResponse.badRequest(res, 'Question is required');
    }
    if (!answer || !answer.trim()) {
      return apiResponse.badRequest(res, 'Answer is required');
    }

    const targetPage = page && page.trim() ? page.trim().toLowerCase() : 'home';

    // If marked as landing featured, unset any existing landing featured
    if (isLandingFeatured) {
      await Faq.updateMany({}, { $set: { isLandingFeatured: false } });
    }

    let itemOrder = order;
    if (itemOrder === undefined || itemOrder === null || itemOrder === '') {
      const count = await Faq.countDocuments({ page: targetPage });
      itemOrder = count + 1;
    }

    const faq = await Faq.create({
      question: question.trim(),
      answer: answer.trim(),
      category: category ? category.trim() : 'General',
      page: targetPage,
      order: Number(itemOrder) || 0,
      isActive: isActive !== false,
      isLandingFeatured: Boolean(isLandingFeatured),
    });

    return apiResponse.created(res, { faq }, 'FAQ created successfully');
  } catch (err) {
    console.error('Error in createFaq:', err);
    return apiResponse.error(res, 'Failed to create FAQ', 500);
  }
};

/**
 * Admin: Update an FAQ (Protected)
 * PUT /api/v1/faqs/admin/:id
 */
export const updateFaq = async (req, res) => {
  try {
    const { id } = req.params;
    const { question, answer, category, order, isActive, isLandingFeatured, page } = req.body;

    const existing = await Faq.findById(id);
    if (!existing) {
      return apiResponse.notFound(res, 'FAQ item not found');
    }

    // If toggled to landing featured, ensure only this one has isLandingFeatured: true
    if (isLandingFeatured) {
      await Faq.updateMany({ _id: { $ne: id } }, { $set: { isLandingFeatured: false } });
    }

    if (question !== undefined) existing.question = question.trim();
    if (answer !== undefined) existing.answer = answer.trim();
    if (category !== undefined) existing.category = category.trim();
    if (page !== undefined) existing.page = page.trim().toLowerCase();
    if (order !== undefined) existing.order = Number(order) || 0;
    if (isActive !== undefined) existing.isActive = Boolean(isActive);
    if (isLandingFeatured !== undefined) existing.isLandingFeatured = Boolean(isLandingFeatured);

    await existing.save();

    return apiResponse.success(res, { faq: existing }, 'FAQ updated successfully');
  } catch (err) {
    console.error('Error in updateFaq:', err);
    return apiResponse.error(res, 'Failed to update FAQ', 500);
  }
};

/**
 * Admin: Delete an FAQ (Protected)
 * DELETE /api/v1/faqs/admin/:id
 */
export const deleteFaq = async (req, res) => {
  try {
    const { id } = req.params;
    const faq = await Faq.findByIdAndDelete(id);
    if (!faq) {
      return apiResponse.notFound(res, 'FAQ item not found');
    }

    // If deleted FAQ was the landing featured, set another active one as featured
    if (faq.isLandingFeatured) {
      const nextFeatured = await Faq.findOne({ isActive: true, page: 'home' }).sort({ order: 1 });
      if (nextFeatured) {
        nextFeatured.isLandingFeatured = true;
        await nextFeatured.save();
      }
    }

    return apiResponse.success(res, null, 'FAQ deleted successfully');
  } catch (err) {
    console.error('Error in deleteFaq:', err);
    return apiResponse.error(res, 'Failed to delete FAQ', 500);
  }
};

/**
 * Admin: Reorder FAQs in bulk (Protected)
 * PUT /api/v1/faqs/admin/reorder
 */
export const reorderFaqs = async (req, res) => {
  try {
    const { items } = req.body; // Array of { id, order }
    if (!Array.isArray(items)) {
      return apiResponse.badRequest(res, 'Items array is required for reordering');
    }

    const bulkOps = items.map((item, idx) => ({
      updateOne: {
        filter: { _id: item.id || item._id },
        update: { $set: { order: item.order !== undefined ? item.order : idx + 1 } },
      },
    }));

    if (bulkOps.length > 0) {
      await Faq.bulkWrite(bulkOps);
    }

    const updated = await Faq.find({}).sort({ order: 1, createdAt: 1 }).lean();
    return apiResponse.success(res, { faqs: updated }, 'FAQs reordered successfully');
  } catch (err) {
    console.error('Error in reorderFaqs:', err);
    return apiResponse.error(res, 'Failed to reorder FAQs', 500);
  }
};

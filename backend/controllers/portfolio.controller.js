import Portfolio from '../models/Portfolio.model.js';
import ApiResponse from '../utils/apiResponse.js';
import { escapeRegex } from '../utils/escapeRegex.js';

export const DEFAULT_PORTFOLIO_PROJECTS = [
  {
    title: 'Nexus Enterprise Cloud ERP & Operational Suite',
    client: 'Nexus Logistics Global',
    category: 'software',
    categoryLabel: 'B2B Enterprise Software',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=75',
    liveUrl: 'https://thebermedia.com/',
    tagline: 'High-Throughput Cloud Resource Management System Handling 1.2M+ Monthly Shipments.',
    industry: 'Freight & Supply Chain Logistics',
    featured: true,
    order: 1,
    isActive: true,
  },
  {
    title: 'Luxe Couture Headless Omnichannel eCommerce Flagship',
    client: 'Luxe Apparel Inc.',
    category: 'ecommerce',
    categoryLabel: 'eCommerce Stores',
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=75',
    liveUrl: 'https://thebermedia.com/',
    tagline: 'Next.js Headless Storefront Delivering 185% YoY Mobile Sales Acceleration.',
    industry: 'Direct-to-Consumer Fashion',
    featured: true,
    order: 2,
    isActive: true,
  },
  {
    title: 'Videonetics AI Video Computing & Security Architecture',
    client: 'Videonetics Technologies',
    category: 'web',
    categoryLabel: 'Websites & Portals',
    image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=75',
    liveUrl: 'https://thebermedia.com/',
    tagline: 'Enterprise Showcase & Interactive Solution Matrix for AI Visual Intelligence.',
    industry: 'AI Video Computing & Smart Cities',
    featured: true,
    order: 3,
    isActive: true,
  },
  {
    title: 'Metso Heavy Machinery & Mineral Processing Portal',
    client: 'Metso Industrial Solutions',
    category: 'software',
    categoryLabel: 'B2B Enterprise Software',
    image: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=75',
    liveUrl: 'https://thebermedia.com/',
    tagline: 'Integrated B2B Equipment Catalog & Telemetric Maintenance Portal.',
    industry: 'Heavy Machinery & Mining Tech',
    featured: false,
    order: 4,
    isActive: true,
  },
  {
    title: 'JBM Buses Clean Transit Operations & Telematics Platform',
    client: 'JBM Electric Vehicles',
    category: 'mobile',
    categoryLabel: 'Mobile Applications',
    image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=75',
    liveUrl: 'https://thebermedia.com/',
    tagline: 'Real-Time EV Fleet Telematics & Depot Charging Orchestration App.',
    industry: 'Automotive & Clean Energy Transit',
    featured: true,
    order: 5,
    isActive: true,
  },
  {
    title: 'Zenith Wealth Biometric Financial Investment App',
    client: 'Zenith Capital Advisors',
    category: 'mobile',
    categoryLabel: 'Mobile Applications',
    image: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=800&q=75',
    liveUrl: 'https://thebermedia.com/',
    tagline: 'Biometric-Secured Investment & Portfolio Tracker Supporting 50K+ Active Investors.',
    industry: 'FinTech & Wealth Management',
    featured: false,
    order: 6,
    isActive: true,
  },
  {
    title: 'Aurora Autonomous Enterprise RAG & Support Agent',
    client: 'HealthShield InsureTech',
    category: 'ai',
    categoryLabel: 'AI & Automation',
    image: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=800&q=75',
    liveUrl: 'https://thebermedia.com/',
    tagline: 'Private Enterprise LLM Agent Deflecting 82% of Repetitive Insurance Claims Queries.',
    industry: 'Healthcare Insurance & Claims',
    featured: true,
    order: 7,
    isActive: true,
  },
  {
    title: 'Agentic B2B Lead Enrichment & Outreach Engine',
    client: 'Apex Scale Ventures',
    category: 'ai',
    categoryLabel: 'AI & Automation',
    image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=800&q=75',
    liveUrl: 'https://thebermedia.com/',
    tagline: 'Autonomous AI Agent Scrapes, Validates, and Personalizes 5,000+ Weekly Enterprise Leads.',
    industry: 'Venture Capital & SaaS Accelerators',
    featured: false,
    order: 8,
    isActive: true,
  },
  {
    title: 'Aurum Alumni High-End Residential Property Platform',
    client: 'Aurum Real Estate Group',
    category: 'web',
    categoryLabel: 'Websites & Portals',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=75',
    liveUrl: 'https://thebermedia.com/',
    tagline: 'Immersive Architectural Experience with Virtual 360° Penthouse Walkthroughs.',
    industry: 'Luxury Residential & Commercial Realty',
    featured: true,
    order: 9,
    isActive: true,
  },
  {
    title: 'Amity Global Student Admissions & Program Discovery Portal',
    client: 'Amity University Global',
    category: 'web',
    categoryLabel: 'Websites & Portals',
    image: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=800&q=75',
    liveUrl: 'https://thebermedia.com/',
    tagline: 'Streamlined Course Discovery & Global Application Engine Handling 500K+ Annual Applicants.',
    industry: 'Higher Education & Academia',
    featured: false,
    order: 10,
    isActive: true,
  },
  {
    title: 'Shivalik Digital Banking & MSME Financial Platform',
    client: 'Shivalik Bank',
    category: 'ecommerce',
    categoryLabel: 'eCommerce Stores',
    image: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=75',
    liveUrl: 'https://thebermedia.com/',
    tagline: 'Instant Account Opening & Paperless MSME Loan Origination Portal.',
    industry: 'Banking & Financial Technology',
    featured: false,
    order: 11,
    isActive: true,
  },
  {
    title: 'Organica D2C Organic Search Domination & Performance Engine',
    client: 'Organica Wellness Foods',
    category: 'marketing',
    categoryLabel: 'Digital Marketing & SEO',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=75',
    liveUrl: 'https://thebermedia.com/',
    tagline: '420% Organic Search Traffic Growth and 3.8x Meta Performance ROAS in 6 Months.',
    industry: 'Consumer Goods & Organic Foods',
    featured: false,
    order: 12,
    isActive: true,
  },
];

/**
 * Seed default portfolio projects if database is empty
 */
export const seedDefaultPortfolio = async () => {
  try {
    const count = await Portfolio.countDocuments();
    if (count === 0) {
      await Portfolio.insertMany(DEFAULT_PORTFOLIO_PROJECTS);
      console.log(`🌱 [Portfolio Seeder] Initialized ${DEFAULT_PORTFOLIO_PROJECTS.length} default portfolio projects.`);
    }
  } catch (error) {
    console.error('Failed to seed default portfolio projects:', error);
  }
};

/**
 * Public: Get active portfolio projects (with optional category filter)
 * GET /api/v1/portfolio
 */
export const getPublicPortfolio = async (req, res, next) => {
  try {
    const { category } = req.query;
    const query = { isActive: true };

    if (category && category !== 'all') {
      query.category = category.toLowerCase().trim();
    }

    const projects = await Portfolio.find(query).sort({ order: 1, createdAt: -1 });
    return ApiResponse.success(res, { projects }, 'Portfolio projects retrieved successfully.');
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Get all portfolio projects (including inactive) with search and filters
 * GET /api/v1/portfolio/admin
 */
export const getAdminPortfolio = async (req, res, next) => {
  try {
    const { search, category } = req.query;
    const query = {};

    if (category && category !== 'all') {
      query.category = category.toLowerCase().trim();
    }

    if (search) {
      const q = escapeRegex(search);
      query.$or = [
        { title: { $regex: q, $options: 'i' } },
        { client: { $regex: q, $options: 'i' } },
        { industry: { $regex: q, $options: 'i' } },
        { categoryLabel: { $regex: q, $options: 'i' } },
      ];
    }

    const projects = await Portfolio.find(query).sort({ order: 1, createdAt: -1 });
    return ApiResponse.success(res, { projects, count: projects.length }, 'Admin portfolio projects retrieved.');
  } catch (error) {
    next(error);
  }
};

/**
 * Admin / Public: Get single portfolio project by ID
 * GET /api/v1/portfolio/:id
 */
export const getPortfolioById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const project = await Portfolio.findById(id);

    if (!project) {
      return ApiResponse.error(res, 'Portfolio project not found.', 404);
    }

    return ApiResponse.success(res, { project }, 'Project details retrieved.');
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Create new portfolio project
 * POST /api/v1/portfolio
 */
export const createPortfolio = async (req, res, next) => {
  try {
    const {
      title,
      client,
      category,
      categoryLabel,
      image,
      liveUrl,
      tagline,
      industry,
      featured,
      order,
      isActive,
    } = req.body;

    if (!title || !image) {
      return ApiResponse.error(res, 'Title/Heading and Cover Image are required.', 400);
    }

    const project = await Portfolio.create({
      title: title.trim(),
      client: client?.trim() || 'BER Client Partner',
      category: category?.toLowerCase().trim() || 'web',
      categoryLabel: categoryLabel?.trim() || 'Websites & Portals',
      image: image.trim(),
      liveUrl: liveUrl?.trim() || '',
      tagline: tagline?.trim() || '',
      industry: industry?.trim() || 'Technology & Digital Transformation',
      featured: Boolean(featured),
      order: typeof order === 'number' ? order : 0,
      isActive: isActive !== false,
    });

    return ApiResponse.success(res, { project }, 'Portfolio project created successfully.', 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Update portfolio project
 * PUT /api/v1/portfolio/:id
 */
export const updatePortfolio = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };

    if (updateData.title) updateData.title = updateData.title.trim();
    if (updateData.client) updateData.client = updateData.client.trim();
    if (updateData.image) updateData.image = updateData.image.trim();
    if (updateData.liveUrl !== undefined) updateData.liveUrl = updateData.liveUrl.trim();

    const project = await Portfolio.findByIdAndUpdate(id, { $set: updateData }, { new: true, runValidators: true });

    if (!project) {
      return ApiResponse.error(res, 'Portfolio project not found.', 404);
    }

    return ApiResponse.success(res, { project }, 'Portfolio project updated successfully.');
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Delete portfolio project
 * DELETE /api/v1/portfolio/:id
 */
export const deletePortfolio = async (req, res, next) => {
  try {
    const { id } = req.params;
    const project = await Portfolio.findByIdAndDelete(id);

    if (!project) {
      return ApiResponse.error(res, 'Portfolio project not found.', 404);
    }

    return ApiResponse.success(res, { deletedId: id }, 'Portfolio project deleted successfully.');
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Upload Portfolio Cover Image
 * POST /api/v1/portfolio/upload-image
 */
export const uploadPortfolioImageHandler = async (req, res, next) => {
  try {
    if (!req.file) {
      return ApiResponse.error(res, 'No cover image file uploaded.', 400);
    }
    const fileUrl = `/uploads/portfolio/${req.file.filename}`;
    return ApiResponse.success(
      res,
      { url: fileUrl, filename: req.file.filename },
      'Cover image uploaded successfully.',
      201
    );
  } catch (error) {
    next(error);
  }
};

import TrackingScript from '../models/TrackingScript.model.js';
import ApiResponse from '../utils/apiResponse.js';
import { escapeRegex } from '../utils/escapeRegex.js';

/**
 * Automatically detects and extracts tracking IDs from snippet strings
 * (e.g. GTM-5RBWJ3Z9, G-XXXXXXXXXX, Meta Pixel ID, Microsoft Clarity)
 */
export const extractTagIds = (code) => {
  if (!code || typeof code !== 'string') return ['Custom Snippet'];

  const detected = new Set();

  // 1. Google Tag Manager ID (e.g. GTM-5RBWJ3Z9)
  const gtmMatches = code.match(/GTM-[A-Z0-9_-]+/gi);
  if (gtmMatches) {
    gtmMatches.forEach((id) => detected.add(id.toUpperCase()));
  }

  // 2. Google Analytics 4 ID (e.g. G-ABC123XYZ)
  const ga4Matches = code.match(/G-[A-Z0-9]+/g);
  if (ga4Matches) {
    ga4Matches.forEach((id) => detected.add(id.toUpperCase()));
  }

  // 3. Google Ads / Conversion ID (e.g. AW-123456789)
  const awMatches = code.match(/AW-[0-9]+/gi);
  if (awMatches) {
    awMatches.forEach((id) => detected.add(id.toUpperCase()));
  }

  // 4. Meta Pixel ID (e.g. fbq('init', '123456789012345'))
  const pixelMatches = code.match(/fbq\s*\(\s*['"]init['"]\s*,\s*['"]([0-9]{10,20})['"]/i);
  if (pixelMatches && pixelMatches[1]) {
    detected.add(`Pixel: ${pixelMatches[1]}`);
  }

  // 5. Microsoft Clarity Project ID
  const clarityMatches = code.match(/clarity\s*,\s*['"]([a-z0-9]{6,12})['"]/i);
  if (clarityMatches && clarityMatches[1]) {
    detected.add(`Clarity: ${clarityMatches[1]}`);
  }

  if (detected.size === 0) {
    return ['Custom Snippet'];
  }

  return Array.from(detected);
};

/**
 * Public: Get all active, published tracking scripts for visitor injection
 * GET /api/v1/scripts/public
 */
export const getPublicActiveScripts = async (req, res, next) => {
  try {
    const scripts = await TrackingScript.find({ isActive: true, status: 'published' }).sort({
      order: 1,
      createdAt: 1,
    });

    const grouped = {
      head: scripts.filter((s) => s.placement === 'HEAD'),
      bodyStart: scripts.filter((s) => s.placement === 'BODY_START'),
      bodyEnd: scripts.filter((s) => s.placement === 'BODY_END'),
    };

    return ApiResponse.success(res, grouped, 'Active tracking scripts retrieved.');
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Get all scripts with search, placement, and status filters, plus stats
 * GET /api/v1/scripts
 */
export const getAdminScripts = async (req, res, next) => {
  try {
    const { placement, status, search } = req.query;
    const query = {};

    if (placement && placement !== 'ALL') {
      query.placement = placement;
    }

    if (status && status !== 'ALL') {
      query.status = status.toLowerCase();
    }

    if (search) {
      const q = escapeRegex(search);
      query.$or = [
        { name: { $regex: q, $options: 'i' } },
        { detectedTagIds: { $regex: q, $options: 'i' } },
        { codeSnippet: { $regex: q, $options: 'i' } },
      ];
    }

    const scripts = await TrackingScript.find(query).sort({ order: 1, createdAt: -1 });

    const totalScripts = await TrackingScript.countDocuments();
    const activePublished = await TrackingScript.countDocuments({ isActive: true, status: 'published' });
    const stagedPreview = await TrackingScript.countDocuments({ status: 'staged' });
    const headSnippets = await TrackingScript.countDocuments({ placement: 'HEAD' });

    return ApiResponse.success(
      res,
      {
        scripts,
        stats: {
          totalScripts,
          activePublished,
          stagedPreview,
          headSnippets,
        },
      },
      'Tracking scripts retrieved successfully.'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Create a new tracking script
 * POST /api/v1/scripts
 */
export const createScript = async (req, res, next) => {
  try {
    const { name, category, placement, codeSnippet, targeting, status, isActive, allowInAdmin } = req.body;

    if (!name?.trim() || !codeSnippet?.trim()) {
      return ApiResponse.error(res, 'Script name and code snippet are required.', 400);
    }

    const detectedTagIds = extractTagIds(codeSnippet);

    const script = await TrackingScript.create({
      name: name.trim(),
      category: category || 'Analytics',
      placement: placement || 'HEAD',
      codeSnippet: codeSnippet.trim(),
      detectedTagIds,
      targeting: targeting || 'All Pages',
      status: status || 'published',
      isActive: isActive !== false,
      allowInAdmin: Boolean(allowInAdmin),
    });

    return ApiResponse.success(res, { script }, 'Tracking script created successfully.', 201);
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Update an existing tracking script
 * PUT /api/v1/scripts/:id
 */
export const updateScript = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };

    if (updateData.name) updateData.name = updateData.name.trim();
    if (updateData.codeSnippet) {
      updateData.codeSnippet = updateData.codeSnippet.trim();
      updateData.detectedTagIds = extractTagIds(updateData.codeSnippet);
    }

    const updated = await TrackingScript.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return ApiResponse.error(res, 'Tracking script not found.', 404);
    }

    return ApiResponse.success(res, { script: updated }, 'Tracking script updated successfully.');
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Quick toggle active state
 * PATCH /api/v1/scripts/:id/toggle
 */
export const toggleScriptActive = async (req, res, next) => {
  try {
    const { id } = req.params;
    const script = await TrackingScript.findById(id);

    if (!script) {
      return ApiResponse.error(res, 'Tracking script not found.', 404);
    }

    script.isActive = !script.isActive;
    await script.save();

    return ApiResponse.success(
      res,
      { script },
      `Script "${script.name}" marked as ${script.isActive ? 'Active' : 'Inactive'}.`
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Delete a tracking script
 * DELETE /api/v1/scripts/:id
 */
export const deleteScript = async (req, res, next) => {
  try {
    const { id } = req.params;
    const script = await TrackingScript.findByIdAndDelete(id);

    if (!script) {
      return ApiResponse.error(res, 'Tracking script not found.', 404);
    }

    return ApiResponse.success(res, { deletedId: id }, `Script "${script.name}" deleted.`);
  } catch (error) {
    next(error);
  }
};

/**
 * Optional Seed: Initializes default approved templates if collection is empty
 */
export const seedDefaultScripts = async () => {
  try {
    const count = await TrackingScript.countDocuments();
    if (count === 0) {
      const sampleGtmHead = `<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-5RBWJ3Z9');</script>
<!-- End Google Tag Manager -->`;

      const sampleGtmBody = `<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-5RBWJ3Z9"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->`;

      await TrackingScript.create([
        {
          name: 'Google Tag Manager (Head)',
          category: 'Analytics',
          placement: 'HEAD',
          codeSnippet: sampleGtmHead,
          detectedTagIds: ['GTM-5RBWJ3Z9'],
          targeting: 'All Pages',
          status: 'published',
          isActive: true,
          allowInAdmin: false,
          order: 1,
        },
        {
          name: 'Google Tag Manager (Body Noscript)',
          category: 'Analytics',
          placement: 'BODY_START',
          codeSnippet: sampleGtmBody,
          detectedTagIds: ['GTM-5RBWJ3Z9'],
          targeting: 'All Pages',
          status: 'published',
          isActive: true,
          allowInAdmin: false,
          order: 2,
        },
      ]);
      console.log('🌱 [Tracking Scripts] Initialized standard GTM container tags.');
    }
  } catch (err) {
    console.error('Failed to seed default tracking scripts:', err);
  }
};

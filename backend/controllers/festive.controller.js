import FestiveTheme from '../models/FestiveTheme.model.js';
import { apiResponse } from '../utils/apiResponse.js';

const AVAILABLE_FESTIVE_PAGES = [
  { key: 'home', label: 'Home Page', paths: ['/'] },
  { key: 'services', label: 'Services Listing', paths: ['/services', '/services-we-provide'] },
  { key: 'service-detail', label: 'Service & Sub-Service Pages', paths: ['/services/*', '/services-we-provide/*'] },
  { key: 'about', label: 'About Us', paths: ['/about-us'] },
  { key: 'portfolio', label: 'Portfolio & Case Studies', paths: ['/portfolio', '/case-studies'] },
  { key: 'news', label: 'News & Blog Articles', paths: ['/news-and-article', '/blog'] },
  { key: 'contact', label: 'Contact Us', paths: ['/contact-us'] },
  { key: 'faq', label: 'FAQ Page', paths: ['/faq'] },
  { key: 'legal', label: 'Terms & Privacy', paths: ['/terms*', '/privacy*'] },
];

const getOrCreateFestiveConfig = async () => {
  let doc = await FestiveTheme.findOne({ key: 'global' }).lean();
  if (!doc) {
    const created = await FestiveTheme.create({ key: 'global' });
    doc = created.toObject();
  }
  return doc;
};

/**
 * Public: Get current Festive Theme config
 * GET /api/v1/festive
 */
export const getPublicFestive = async (req, res, next) => {
  try {
    const festive = await getOrCreateFestiveConfig();
    return apiResponse.success(res, { festive }, 'Festive theme config retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Get Festive Theme config
 * GET /api/v1/festive/admin
 */
export const getAdminFestive = async (req, res, next) => {
  try {
    const festive = await getOrCreateFestiveConfig();
    return apiResponse.success(
      res,
      { festive, availablePages: AVAILABLE_FESTIVE_PAGES },
      'Admin festive theme config retrieved'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Update Festive Theme config
 * PUT /api/v1/festive/admin
 */
export const updateAdminFestive = async (req, res, next) => {
  try {
    const updateData = { ...req.body };
    delete updateData._id;
    delete updateData.key;

    const updated = await FestiveTheme.findOneAndUpdate(
      { key: 'global' },
      { $set: updateData },
      { new: true, upsert: true, runValidators: true }
    );

    return apiResponse.success(res, { festive: updated }, 'Festive theme updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Upload Festive Image or Video
 * POST /api/v1/festive/admin/upload-media
 */
export const uploadFestiveMediaHandler = async (req, res, next) => {
  try {
    if (!req.file) {
      return apiResponse.error(res, 'No media file uploaded.', 400);
    }

    const fileUrl = `/uploads/festive/${req.file.filename}`;
    return apiResponse.success(
      res,
      {
        url: fileUrl,
        filename: req.file.filename,
        size: req.file.size,
        mimetype: req.file.mimetype,
      },
      'Festive media uploaded successfully',
      201
    );
  } catch (error) {
    next(error);
  }
};

import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const baseUploadDir = path.join(__dirname, '../../uploads');

const uploadDir = path.join(baseUploadDir, 'blogs');
const heroUploadDir = path.join(baseUploadDir, 'hero');
const aboutUploadDir = path.join(baseUploadDir, 'about');
const serviceUploadDir = path.join(baseUploadDir, 'services');
const showcaseUploadDir = path.join(baseUploadDir, 'showcase');
const seoUploadDir = path.join(baseUploadDir, 'seo');
const portfolioUploadDir = path.join(baseUploadDir, 'portfolio');
const festiveUploadDir = path.join(baseUploadDir, 'festive');

// Ensure destination folders exist safely
const ensureDirSafe = (dir) => {
  try {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  } catch (err) {
    console.warn(`[Upload Dir Notice] ${dir}:`, err?.message || err);
  }
};

ensureDirSafe(uploadDir);
ensureDirSafe(heroUploadDir);
ensureDirSafe(aboutUploadDir);
ensureDirSafe(serviceUploadDir);
ensureDirSafe(showcaseUploadDir);
ensureDirSafe(seoUploadDir);
ensureDirSafe(portfolioUploadDir);
ensureDirSafe(festiveUploadDir);

// Reusable safe storage engine
const createSafeDiskStorage = (targetDir, prefix) => {
  return multer.diskStorage({
    destination: (req, file, cb) => {
      try {
        if (!fs.existsSync(targetDir)) {
          fs.mkdirSync(targetDir, { recursive: true });
        }
        cb(null, targetDir);
      } catch (err) {
        cb(err);
      }
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const cleanName = path
        .basename(file.originalname, ext)
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '-');
      const uniqueName = `${prefix}-${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
      cb(null, uniqueName);
    },
  });
};

const storage = createSafeDiskStorage(uploadDir, 'img');
const heroStorage = createSafeDiskStorage(heroUploadDir, 'hero');
const aboutStorage = createSafeDiskStorage(aboutUploadDir, 'about');
const serviceStorage = createSafeDiskStorage(serviceUploadDir, 'service');
const showcaseStorage = createSafeDiskStorage(showcaseUploadDir, 'showcase');
const seoStorage = createSafeDiskStorage(seoUploadDir, 'seo');
const portfolioStorage = createSafeDiskStorage(portfolioUploadDir, 'portfolio');
const festiveStorage = createSafeDiskStorage(festiveUploadDir, 'festive');

const ALLOWED_IMAGE_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);
const ALLOWED_IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

const ALLOWED_MEDIA_EXT = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.gif',
  '.mp4',
  '.webm',
  '.ogg',
  '.mov',
]);
const ALLOWED_MEDIA_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'video/mp4',
  'video/webm',
  'video/ogg',
  'video/quicktime',
]);

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const mime = (file.mimetype || '').toLowerCase();

  if (ALLOWED_IMAGE_EXT.has(ext) && ALLOWED_IMAGE_MIME.has(mime)) {
    cb(null, true);
  } else {
    cb(new Error('Only valid raster image files (JPG, PNG, WebP, GIF) are permitted.'), false);
  }
};

export const uploadBlogImage = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB limit
  },
}).single('image');

export const uploadHeroImage = multer({
  storage: heroStorage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
}).single('image');

const mediaFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const mime = (file.mimetype || '').toLowerCase();

  if (ALLOWED_MEDIA_EXT.has(ext) && ALLOWED_MEDIA_MIME.has(mime)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        'Only valid media files (JPG, PNG, WebP, GIF, MP4, WebM, OGG, MOV) are permitted.'
      ),
      false
    );
  }
};

export const uploadHeroMedia = multer({
  storage: heroStorage,
  fileFilter: mediaFilter,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB for hero videos/media
  },
}).single('file');

export const uploadFestiveMedia = multer({
  storage: festiveStorage,
  fileFilter: mediaFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB for festive images/videos
  },
}).single('file');

export const uploadAboutImage = multer({
  storage: aboutStorage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
}).single('image');

export const uploadServiceImage = multer({
  storage: serviceStorage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
}).single('image');

export const uploadShowcaseImage = multer({
  storage: showcaseStorage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
}).single('image');

export const uploadSeoImage = multer({
  storage: seoStorage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
}).single('image');

export const uploadPortfolioImage = multer({
  storage: portfolioStorage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
}).single('image');

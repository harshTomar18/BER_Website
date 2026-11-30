import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

dotenv.config({ path: path.join(rootDir, '.env') });

const sourceInnerDir = path.join(rootDir, 'public', 'images', 'services_inner');
const sourceOuterDir = path.join(rootDir, 'public', 'images', 'services_outer');
const destInnerDir = path.join(rootDir, 'public', 'images', 'services', 'inner');
const destOuterDir = path.join(rootDir, 'public', 'images', 'services', 'outer');

fs.mkdirSync(destInnerDir, { recursive: true });
fs.mkdirSync(destOuterDir, { recursive: true });

function slugify(name) {
  return name
    .toLowerCase()
    .replace(/\.jpg|\.png|\.jpeg/gi, '')
    .replace(/&/g, 'and')
    .replace(/_/g, '-')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function processDirectory(srcDir, destDir) {
  const files = fs.readdirSync(srcDir);
  const result = {};

  for (const file of files) {
    if (!file.match(/\.(jpg|jpeg|png)$/i)) continue;
    const srcPath = path.join(srcDir, file);
    const cleanSlug = slugify(file);
    const destWebpName = `${cleanSlug}.webp`;
    const destJpgName = `${cleanSlug}.jpg`;
    const destWebpPath = path.join(destDir, destWebpName);
    const destJpgPath = path.join(destDir, destJpgName);

    // Convert to webp with high quality compression
    await sharp(srcPath)
      .webp({ quality: 85 })
      .toFile(destWebpPath);

    // Also keep optimized jpg
    await sharp(srcPath)
      .jpeg({ quality: 85, progressive: true })
      .toFile(destJpgPath);

    const relativeWebp = `/images/services/${path.basename(destDir)}/${destWebpName}`;
    result[file] = relativeWebp;
    console.log(`✓ Processed [${path.basename(destDir)}]: ${file} -> ${relativeWebp}`);
  }

  return result;
}

async function run() {
  console.log('--- Step 1: Processing & Optimizing Service Images ---');
  const innerMap = await processDirectory(sourceInnerDir, destInnerDir);
  const outerMap = await processDirectory(sourceOuterDir, destOuterDir);

  console.log('\n--- Step 2: Updating MongoDB Services ---');
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.warn('MONGODB_URI not found in .env, skipping DB update');
    return;
  }

  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB Atlas');

  const Service = mongoose.models.Service || mongoose.model('Service', new mongoose.Schema({}, { strict: false }));
  const services = await Service.find({});

  for (const s of services) {
    const slug = s.slug;
    let updated = false;

    // Outer & Hero Image Mapping
    if (slug === 'ecommerce-website-development') {
      if (outerMap['Ecommerce Store.jpg']) {
        s.image = outerMap['Ecommerce Store.jpg'];
        s.galleryImage = outerMap['Ecommerce Store.jpg'];
        updated = true;
      }
      if (innerMap['Ecommerce Store.jpg']) {
        s.heroImage = innerMap['Ecommerce Store.jpg'];
        updated = true;
      }
    } else if (slug === 'digital-marketing') {
      if (outerMap['Digital Marketing.jpg']) {
        s.image = outerMap['Digital Marketing.jpg'];
        s.galleryImage = outerMap['Digital Marketing.jpg'];
        updated = true;
      }
      if (innerMap['Digital Marketing.jpg']) {
        s.heroImage = innerMap['Digital Marketing.jpg'];
        updated = true;
      }
    } else if (slug === 'branding-graphic-design-services') {
      if (outerMap['Branding & Design.jpg']) {
        s.image = outerMap['Branding & Design.jpg'];
        s.galleryImage = outerMap['Branding & Design.jpg'];
        updated = true;
      }
      if (innerMap['Branding & Design.jpg']) {
        s.heroImage = innerMap['Branding & Design.jpg'];
        updated = true;
      }
    } else if (slug === 'ai-automation-services') {
      if (innerMap['AI Automation Services.jpg']) {
        s.heroImage = innerMap['AI Automation Services.jpg'];
        s.image = innerMap['AI Automation Services.jpg'];
        updated = true;
      }
    }

    // Match Key Deliverables items
    if (s.keyDeliverables?.items && Array.isArray(s.keyDeliverables.items)) {
      s.keyDeliverables.items.forEach((item) => {
        // Find matching image from innerMap
        for (const [rawName, webpPath] of Object.entries(innerMap)) {
          const rawBase = rawName.replace(/\.jpg|\.png/i, '').toLowerCase().replace(/&/g, 'and');
          const titleBase = (item.title || '').toLowerCase().replace(/&/g, 'and');
          if (titleBase.includes(rawBase) || rawBase.includes(titleBase)) {
            item.image = webpPath;
            updated = true;
            console.log(`  -> Matched deliverable "${item.title}" to ${webpPath}`);
          }
        }
      });
    }

    // Match Capabilities items
    if (s.capabilities && Array.isArray(s.capabilities)) {
      s.capabilities.forEach((cap) => {
        for (const [rawName, webpPath] of Object.entries(innerMap)) {
          const rawBase = rawName.replace(/\.jpg|\.png/i, '').toLowerCase().replace(/&/g, 'and');
          const titleBase = (cap.title || '').toLowerCase().replace(/&/g, 'and');
          if (titleBase.includes(rawBase) || rawBase.includes(titleBase)) {
            cap.image = webpPath;
            updated = true;
          }
        }
      });
    }

    if (updated) {
      s.markModified('keyDeliverables');
      s.markModified('capabilities');
      await s.save();
      console.log(`✓ Updated MongoDB record for: ${slug}`);
    }
  }

  await mongoose.disconnect();
  console.log('\nAll done successfully!');
}

run().catch((err) => {
  console.error('Error running image processor:', err);
  process.exit(1);
});

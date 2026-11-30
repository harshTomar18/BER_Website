import mongoose from 'mongoose';

const sitemapSchema = new mongoose.Schema(
  {
    loc: {
      type: String,
      required: [true, 'URL path/location is required'],
      unique: true,
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Page/Resource title is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: ['core', 'service', 'blog', 'portfolio', 'custom'],
      default: 'core',
      index: true,
    },
    priority: {
      type: Number,
      default: 0.8,
      min: 0.1,
      max: 1.0,
    },
    changefreq: {
      type: String,
      enum: ['always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly', 'never'],
      default: 'weekly',
    },
    isIncluded: {
      type: Boolean,
      default: true,
      index: true,
    },
    lastmod: {
      type: Date,
      default: Date.now,
    },
    isCustom: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

sitemapSchema.index({ isIncluded: 1, priority: -1 });

const Sitemap = mongoose.models.Sitemap || mongoose.model('Sitemap', sitemapSchema);
export default Sitemap;

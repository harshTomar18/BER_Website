import mongoose from 'mongoose';

/**
 * SEO & Meta Tags Schema
 * Powers dynamic per-page Google SEO, Canonical URLs, Robots, and Social Sharing (OpenGraph/Twitter)
 */
const SeoSchema = new mongoose.Schema(
  {
    pageKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    pageName: {
      type: String,
      required: true,
      trim: true,
    },
    pagePath: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Meta Page Title is required.'],
      trim: true,
      maxlength: [120, 'Meta title should not exceed 120 characters.'],
    },
    description: {
      type: String,
      required: [true, 'Meta Description is required.'],
      trim: true,
      maxlength: [350, 'Meta description should not exceed 350 characters.'],
    },
    keywords: {
      type: [String],
      default: [],
    },
    canonicalUrl: {
      type: String,
      trim: true,
      default: '',
    },
    robots: {
      type: String,
      enum: ['index, follow', 'noindex, follow', 'index, nofollow', 'noindex, nofollow'],
      default: 'index, follow',
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
    ogTitle: {
      type: String,
      trim: true,
      default: '',
    },
    ogDescription: {
      type: String,
      trim: true,
      default: '',
    },
    ogImage: {
      type: String,
      trim: true,
      default: '',
    },
    twitterCard: {
      type: String,
      enum: ['summary', 'summary_large_image'],
      default: 'summary_large_image',
    },
    schemaEnabled: {
      type: Boolean,
      default: true,
    },
    schemaMode: {
      type: String,
      enum: ['auto', 'custom'],
      default: 'auto',
    },
    customSchema: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

export const Seo = mongoose.model('Seo', SeoSchema);
export default Seo;

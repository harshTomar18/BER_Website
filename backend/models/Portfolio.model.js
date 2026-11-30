import mongoose from 'mongoose';

const portfolioSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title/heading is required'],
      trim: true,
    },
    client: {
      type: String,
      default: 'BER Client Partner',
      trim: true,
    },
    category: {
      type: String,
      default: 'web',
      trim: true,
      lowercase: true,
      index: true,
    },
    categoryLabel: {
      type: String,
      default: 'Websites & Portals',
      trim: true,
    },
    image: {
      type: String,
      required: [true, 'Project cover image is required'],
      trim: true,
    },
    liveUrl: {
      type: String,
      default: '',
      trim: true,
    },
    tagline: {
      type: String,
      default: '',
      trim: true,
    },
    industry: {
      type: String,
      default: 'Technology & Digital Transformation',
      trim: true,
    },
    featured: {
      type: Boolean,
      default: false,
      index: true,
    },
    order: {
      type: Number,
      default: 0,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

portfolioSchema.index({ order: 1, createdAt: -1 });

const Portfolio = mongoose.models.Portfolio || mongoose.model('Portfolio', portfolioSchema);
export default Portfolio;

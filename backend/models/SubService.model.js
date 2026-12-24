import mongoose from 'mongoose';

const CapabilitySchema = new mongoose.Schema(
  {
    icon: { type: String, default: 'Layout', trim: true },
    title: { type: String, default: '', trim: true },
    desc: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const TechItemSchema = new mongoose.Schema(
  {
    name: { type: String, default: '', trim: true },
    color: { type: String, default: '#1385ac', trim: true },
  },
  { _id: false }
);

const ProcessStepSchema = new mongoose.Schema(
  {
    step: { type: String, default: '01', trim: true },
    title: { type: String, default: '', trim: true },
    desc: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const BenefitItemSchema = new mongoose.Schema(
  {
    value: { type: String, default: '', trim: true },
    label: { type: String, default: '', trim: true },
    desc: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const GuaranteeItemSchema = new mongoose.Schema(
  {
    icon: { type: String, default: 'ShieldCheck', trim: true },
    title: { type: String, default: '', trim: true },
    desc: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const DeliverableModuleSchema = new mongoose.Schema(
  {
    title: { type: String, default: '', trim: true },
    desc: { type: String, default: '', trim: true },
    hudTag: { type: String, default: '', trim: true },
    metric: { type: String, default: '', trim: true },
    icon: { type: String, default: 'Layout', trim: true },
    image: { type: String, default: '', trim: true },
    deliverables: { type: [String], default: [] },
  },
  { _id: false }
);

const KeyDeliverablesSchema = new mongoose.Schema(
  {
    eyebrow: { type: String, default: 'Core Architecture', trim: true },
    title: { type: String, default: 'Explore Key Deliverables & Systems', trim: true },
    subtitle: {
      type: String,
      default: 'Select any module to inspect detailed deliverables and implementation specifications.',
      trim: true,
    },
    items: { type: [DeliverableModuleSchema], default: [] },
  },
  { _id: false }
);

const SubFaqSchema = new mongoose.Schema(
  {
    q: { type: String, default: '', trim: true },
    a: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const HeaderMetaSchema = new mongoose.Schema(
  {
    eyebrow: { type: String, default: '', trim: true },
    title: { type: String, default: '', trim: true },
    subtitle: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const SubServiceSchema = new mongoose.Schema(
  {
    parentSlug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    metaTitle: {
      type: String,
      default: '',
      trim: true,
    },
    metaDescription: {
      type: String,
      default: '',
      trim: true,
    },
    keywords: {
      type: [String],
      default: [],
    },
    eyebrow: {
      type: String,
      default: 'Specialized Service Solution',
      trim: true,
    },
    badge: {
      type: String,
      default: '',
      trim: true,
    },
    tagline: {
      type: String,
      default: '',
      trim: true,
    },
    short: {
      type: String,
      default: '',
      trim: true,
    },
    order: {
      type: Number,
      default: 0,
      index: true,
    },
    heroImage: {
      type: String,
      default: '',
      trim: true,
    },
    image: {
      type: String,
      default: '',
      trim: true,
    },
    overview: {
      type: [String],
      default: [],
    },
    capabilities: {
      type: [CapabilitySchema],
      default: [],
    },
    keyDeliverables: {
      type: KeyDeliverablesSchema,
      default: () => ({}),
    },
    techStackHeader: {
      type: HeaderMetaSchema,
      default: () => ({
        eyebrow: 'Battle-Tested Stack',
        title: 'Technologies & Platforms',
        subtitle: 'Modern tools and frameworks selected for performance, security, and maintainability.',
      }),
    },
    techStack: {
      type: [TechItemSchema],
      default: [],
    },
    processHeader: {
      type: HeaderMetaSchema,
      default: () => ({
        eyebrow: 'Execution Roadmap',
        title: 'Our 4-Step Delivery Process',
        subtitle: 'Structured milestones with transparent staging reviews and measurable outcomes.',
      }),
    },
    process: {
      type: [ProcessStepSchema],
      default: [],
    },
    benefitsHeader: {
      type: HeaderMetaSchema,
      default: () => ({
        eyebrow: 'Measurable ROI',
        title: 'Target Business Outcomes',
        subtitle: 'Concrete performance and conversion benchmarks we engineer for every client.',
      }),
    },
    benefits: {
      type: [BenefitItemSchema],
      default: [],
    },
    guarantees: {
      type: [GuaranteeItemSchema],
      default: () => [
        {
          icon: 'ShieldCheck',
          title: '100% NDA Protection',
          desc: 'Strict non-disclosure agreements with complete client ownership of code and assets.',
        },
        {
          icon: 'Clock',
          title: '24h Scoping Turnaround',
          desc: 'Fast technical review and detailed milestone estimation within 24 business hours.',
        },
        {
          icon: 'Lock',
          title: 'Enterprise-Grade Security',
          desc: 'OWASP-aligned security hardening, SSL encryption, and clean architecture standards.',
        },
        {
          icon: 'Award',
          title: 'Dedicated SLA Support',
          desc: 'Continuous monitoring, updates, and responsive post-launch engineering support.',
        },
      ],
    },
    faqs: {
      type: [SubFaqSchema],
      default: [],
    },
    useCases: {
      type: [{ title: { type: String, default: '', trim: true }, desc: { type: String, default: '', trim: true } }],
      default: [],
    },
    finalCta: {
      title: { type: String, default: 'Ready to launch your project?', trim: true },
      desc: {
        type: String,
        default: 'Book a free consultation with our specialists to get a custom roadmap and quote.',
        trim: true,
      },
      buttonText: { type: String, default: 'Get Free Consultation', trim: true },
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

SubServiceSchema.index({ parentSlug: 1, slug: 1 }, { unique: true });

export default mongoose.model('SubService', SubServiceSchema);

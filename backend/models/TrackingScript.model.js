import mongoose from 'mongoose';

const trackingScriptSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Script name is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: ['Analytics', 'Marketing', 'Heatmap', 'Essential', 'Custom'],
      default: 'Analytics',
    },
    placement: {
      type: String,
      enum: ['HEAD', 'BODY_START', 'BODY_END'],
      default: 'HEAD',
      index: true,
    },
    codeSnippet: {
      type: String,
      required: [true, 'Code snippet is required'],
    },
    detectedTagIds: {
      type: [String],
      default: [],
    },
    targeting: {
      type: String,
      default: 'All Pages',
    },
    status: {
      type: String,
      enum: ['published', 'draft', 'staged'],
      default: 'published',
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    allowInAdmin: {
      type: Boolean,
      default: false,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

trackingScriptSchema.index({ isActive: 1, placement: 1, status: 1 });

const TrackingScript =
  mongoose.models.TrackingScript || mongoose.model('TrackingScript', trackingScriptSchema);

export default TrackingScript;

import mongoose from 'mongoose';

const FestiveThemeSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      unique: true,
      default: 'global',
      trim: true,
    },
    mode: {
      type: String,
      enum: ['auto', 'scheduled', 'always_on', 'off'],
      default: 'auto',
    },
    preset: {
      type: String,
      enum: ['christmas', 'new-year', 'custom'],
      default: 'christmas',
    },
    startDate: {
      type: String,
      default: '',
      trim: true,
    },
    endDate: {
      type: String,
      default: '',
      trim: true,
    },
    ornamentsImg: {
      type: String,
      default: '/festive/christmas-ornaments.png',
      trim: true,
    },
    heroSleighImg: {
      type: String,
      default: '/festive/santa-sleigh-gifts.png',
      trim: true,
    },
    navbarVideoSrc: {
      type: String,
      default: '',
      trim: true,
    },
    heroVideoSrc: {
      type: String,
      default: '',
      trim: true,
    },
    topLineEnabled: {
      type: Boolean,
      default: true,
    },
    navbarDecorEnabled: {
      type: Boolean,
      default: true,
    },
    heroRunnerEnabled: {
      type: Boolean,
      default: true,
    },
    footerRunnerEnabled: {
      type: Boolean,
      default: true,
    },
    particlesEnabled: {
      type: Boolean,
      default: true,
    },
    heroPagesOnly: {
      type: Boolean,
      default: false,
    },
    runnerPages: {
      type: [String],
      default: ['all'],
    },
    topLineGradient: {
      type: String,
      default: '',
      trim: true,
    },
    particleSymbols: {
      type: [String],
      default: ['❄', '❅', '✦'],
    },
    particleColors: {
      type: [String],
      default: ['#bae6fd', '#e0f2fe', '#fde68a'],
    },
  },
  {
    timestamps: true,
  }
);

const FestiveTheme = mongoose.model('FestiveTheme', FestiveThemeSchema);
export default FestiveTheme;

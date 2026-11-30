import mongoose from 'mongoose';

const ContactInquirySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required.'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters.'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required.'],
      trim: true,
      maxlength: [20, 'Phone number cannot exceed 20 characters.'],
      validate: {
        validator: function (v) {
          if (!v) return false;
          let cleaned = v.replace(/[\s\-\(\)]/g, '');
          if (cleaned.startsWith('+91')) cleaned = cleaned.slice(3);
          else if (cleaned.startsWith('91') && cleaned.length === 12) cleaned = cleaned.slice(2);
          else if (cleaned.startsWith('+')) cleaned = cleaned.slice(1);
          return cleaned.length === 10 && /^\d{10}$/.test(cleaned);
        },
        message: 'Phone number must be exactly 10 digits.',
      },
    },
    email: {
      type: String,
      required: [true, 'Email address is required.'],
      trim: true,
      lowercase: true,
      match: [/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, 'Please enter a valid email address.'],
    },
    company: {
      type: String,
      trim: true,
      maxlength: [100, 'Company name cannot exceed 100 characters.'],
      default: '',
    },
    service: {
      type: String,
      trim: true,
      default: 'General Inquiry',
    },
    message: {
      type: String,
      trim: true,
      maxlength: [3000, 'Message cannot exceed 3000 characters.'],
      default: '',
    },
    type: {
      type: String,
      enum: ['contact', 'consultation'],
      default: 'contact',
    },
    status: {
      type: String,
      enum: ['new', 'contacted', 'in_progress', 'closed'],
      default: 'new',
    },
    ipAddress: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Optimize query performance for admin retrieval
ContactInquirySchema.index({ createdAt: -1 });
ContactInquirySchema.index({ email: 1 });
ContactInquirySchema.index({ type: 1 });
ContactInquirySchema.index({ status: 1 });

export const ContactInquiry = mongoose.model('ContactInquiry', ContactInquirySchema);

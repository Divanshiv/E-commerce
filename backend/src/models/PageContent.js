import mongoose from 'mongoose';

const pageContentSchema = new mongoose.Schema(
  {
    page: {
      type: String,
      unique: true,
      required: true,
      enum: [
        'terms_and_conditions',
        'privacy_policy',
        'about_us',
        'faq',
        'cancellation_policy',
        'refund_policy',
        'return_policy',
      ],
    },
    title: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    metaDescription: String,
  },
  { timestamps: true }
);

export default mongoose.model('PageContent', pageContentSchema);

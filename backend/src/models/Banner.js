import mongoose from 'mongoose';

const bannerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    subtitle: String,
    image: {
      url: { type: String, required: true },
      publicId: String,
    },
    link: String,
    position: {
      type: String,
      enum: ['hero', 'featured', 'promotional', 'sidebar'],
      default: 'hero',
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    startDate: Date,
    endDate: Date,
    bgColor: String,
    textColor: String,
  },
  { timestamps: true }
);

export default mongoose.model('Banner', bannerSchema);

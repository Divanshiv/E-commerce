import mongoose from 'mongoose';

const businessSettingSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    value: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    group: {
      type: String,
      enum: [
        'general',
        'store',
        'payment',
        'mail',
        'sms',
        'firebase',
        'social_login',
        'recaptcha',
        'seo',
        'cookies',
        'otp',
        'maintenance',
        'third_party',
        'app',
        'order',
        'customer',
      ],
      default: 'general',
    },
    description: String,
    isPublic: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model('BusinessSetting', businessSettingSchema);

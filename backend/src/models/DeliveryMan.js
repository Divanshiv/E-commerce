import mongoose from 'mongoose';

const deliveryManSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    password: {
      type: String,
    },
    avatar: {
      url: String,
      publicId: String,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isApproved: {
      type: Boolean,
      default: false,
    },
    applicationStatus: {
      type: String,
      enum: ['pending', 'approved', 'denied'],
      default: 'pending',
    },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] },
      address: String,
    },
    vehicleType: {
      type: String,
      enum: ['bicycle', 'motorcycle', 'car', 'van', 'truck'],
      default: 'motorcycle',
    },
    ratings: {
      average: { type: Number, default: 0 },
      count: { type: Number, default: 0 },
    },
    earnings: {
      type: Number,
      default: 0,
    },
    totalDeliveries: {
      type: Number,
      default: 0,
    },
    currentOrders: {
      type: Number,
      default: 0,
    },
    branch: {
      type: String,
      default: 'main',
    },
    fcmToken: String,
  },
  { timestamps: true }
);

deliveryManSchema.index({ location: '2dsphere' });

export default mongoose.model('DeliveryMan', deliveryManSchema);

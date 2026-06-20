import mongoose from 'mongoose';

const areaChargeSchema = new mongoose.Schema(
  {
    areaName: { type: String, required: true },
    charge: { type: Number, required: true },
    isActive: { type: Boolean, default: true },
  },
  { _id: true }
);

const deliveryChargeSchema = new mongoose.Schema(
  {
    chargeType: {
      type: String,
      enum: ['fixed', 'kilometer_wise', 'area_wise'],
      default: 'fixed',
    },
    fixedCharge: {
      type: Number,
      default: 49,
    },
    perKmCharge: {
      type: Number,
      default: 10,
    },
    baseKm: {
      type: Number,
      default: 5,
    },
    areaCharges: [areaChargeSchema],
    freeDeliveryThreshold: {
      type: Number,
      default: 999,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model('DeliveryCharge', deliveryChargeSchema);

import mongoose from 'mongoose';

const timeSlotSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    startTime: {
      type: String,
      required: true,
    },
    endTime: {
      type: String,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
    maxOrders: {
      type: Number,
      default: 50,
    },
  },
  { timestamps: true }
);

export default mongoose.model('TimeSlot', timeSlotSchema);

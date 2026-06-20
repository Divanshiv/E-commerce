import mongoose from 'mongoose';

const currencySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    symbol: {
      type: String,
      required: true,
    },
    symbolPosition: {
      type: String,
      enum: ['before', 'after'],
      default: 'before',
    },
    exchangeRate: {
      type: Number,
      required: true,
      default: 1,
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Currency', currencySchema);

import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
    },
    phone: {
      type: String,
      trim: true,
    },
    role: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CustomRole',
    },
    roleType: {
      type: String,
      enum: ['admin', 'employee'],
      default: 'employee',
    },
    avatar: String,
    isActive: {
      type: Boolean,
      default: true,
    },
    fcmToken: String,
  },
  { timestamps: true }
);

export default mongoose.model('Employee', employeeSchema);

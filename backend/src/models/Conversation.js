import mongoose from 'mongoose';

const conversationSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
    },
    subject: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['open', 'closed', 'pending'],
      default: 'open',
    },
    lastMessageAt: Date,
    unreadCustomer: { type: Number, default: 0 },
    unreadAdmin: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Conversation', conversationSchema);

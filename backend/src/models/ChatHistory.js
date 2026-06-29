import mongoose from 'mongoose';

const chatMessageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['user', 'assistant', 'system'],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
);

const chatHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    sessionId: {
      type: String,
      default: null,
    },
    messages: [chatMessageSchema],
    context: {
      lastPage: String,
      metadata: mongoose.Schema.Types.Mixed,
    },
  },
  { timestamps: true },
);

chatHistorySchema.index({ user: 1, updatedAt: -1 });
chatHistorySchema.index({ sessionId: 1 });

export default mongoose.model('ChatHistory', chatHistorySchema);

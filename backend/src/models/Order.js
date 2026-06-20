import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      unique: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        name: String,
        image: String,
        size: String,
        quantity: Number,
        price: Number,
      },
    ],
    subtotal: {
      type: Number,
      required: true,
    },
    discount: {
      type: Number,
      default: 0,
    },
    shippingCharges: {
      type: Number,
      default: 0,
    },
    total: {
      type: Number,
      required: true,
    },
    couponApplied: String,
    payment: {
      method: {
        type: String,
        enum: ['razorpay', 'google_pay', 'phonepe', 'cod'],
        default: 'razorpay',
      },
      paymentMethod: {
        type: String,
        default: null,
      },
      razorpayOrderId: String,
      razorpayPaymentId: String,
      status: {
        type: String,
        enum: ['pending', 'paid', 'failed'],
        default: 'pending',
      },
    },
    address: {
      street: String,
      city: String,
      state: String,
      pincode: String,
      phone: String,
    },
    status: {
      type: String,
      enum: [
        'pending', 'confirmed', 'processing', 'shipped',
        'out_for_delivery', 'delivered', 'cancelled', 'returned', 'failed',
      ],
      default: 'pending',
    },
    trackingNumber: String,
    trackingUpdates: [
      {
        status: {
          type: String,
          enum: [
            'pending', 'confirmed', 'processing', 'shipped',
            'out_for_delivery', 'delivered', 'cancelled', 'returned', 'failed',
          ],
          required: true,
        },
        location: { type: String, default: '' },
        note: { type: String, default: '' },
        timestamp: { type: Date, default: Date.now },
      },
    ],
    deliveryCoordinates: {
      lat: { type: Number },
      lng: { type: Number },
    },

    // Delivery man assignment
    deliveryMan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DeliveryMan',
      default: null,
    },
    deliveryManAssignedAt: Date,

    // Time slot & delivery date
    timeSlot: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TimeSlot',
    },
    deliveryDate: Date,
    deliveryNote: String,

    // Payment reference & offline payment
    paymentReferenceCode: String,
    isOfflinePayment: { type: Boolean, default: false },
    offlinePaymentVerified: { type: Boolean, default: false },
    offlinePaymentImage: String,

    // Shipping info
    shippingMethod: {
      type: String,
      enum: ['standard', 'express'],
      default: 'standard',
    },
    deliveryArea: String,
    deliveryAreaCharge: { type: Number, default: 0 },

    // Expense tracking for reports
    expenseNote: String,
    expenseCategory: {
      type: String,
      enum: ['shipping', 'packaging', 'discount', 'refund', 'other'],
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// Generate order number before saving
orderSchema.pre('save', async function (next) {
  if (this.isNew) {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    this.orderNumber = `ORD-${timestamp}-${random}`;
  }
  next();
});

export default mongoose.model('Order', orderSchema);

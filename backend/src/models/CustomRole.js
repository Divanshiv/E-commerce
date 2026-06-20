import mongoose from 'mongoose';

const MODULE_PERMISSIONS = [
  'product_management',
  'order_management',
  'user_management',
  'promotion_management',
  'report_management',
  'system_management',
  'support_management',
  'pos_management',
];

const customRoleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
    },
    permissions: {
      type: Map,
      of: Boolean,
      default: () => {
        const perms = {};
        MODULE_PERMISSIONS.forEach(m => { perms[m] = false; });
        return perms;
      },
    },
    description: String,
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

customRoleSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = this.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }
  next();
});

export default mongoose.model('CustomRole', customRoleSchema);

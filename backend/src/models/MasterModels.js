import mongoose from 'mongoose';

const simpleMasterSchema = (extra = {}) =>
  new mongoose.Schema(
    {
      name: { type: String, required: true, trim: true },
      code: { type: String, trim: true, default: '' },
      description: { type: String, default: '' },
      isActive: { type: Boolean, default: true },
      ...extra,
    },
    { timestamps: true },
  );

export const Brand = mongoose.model('Brand', simpleMasterSchema());
export const Category = mongoose.model('Category', simpleMasterSchema());
export const Company = mongoose.model(
  'Company',
  simpleMasterSchema({ gstin: { type: String, default: '' }, phone: { type: String, default: '' } }),
);
export const Customer = mongoose.model(
  'Customer',
  simpleMasterSchema({
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    address: { type: String, default: '' },
  }),
);
export const Supplier = mongoose.model(
  'Supplier',
  simpleMasterSchema({
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    address: { type: String, default: '' },
  }),
);
export const Product = mongoose.model(
  'Product',
  simpleMasterSchema({
    sku: { type: String, required: true, unique: true, trim: true },
    brandId: { type: mongoose.Schema.Types.ObjectId, ref: 'Brand', default: null },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
    unit: { type: String, default: 'PCS' },
    reorderLevel: { type: Number, default: 0 },
  }),
);
export const Batch = mongoose.model(
  'Batch',
  new mongoose.Schema(
    {
      batchNo: { type: String, required: true, trim: true },
      productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
      branchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch', required: true },
      expiryDate: { type: Date, default: null },
      mrp: { type: Number, default: 0 },
      isActive: { type: Boolean, default: true },
    },
    { timestamps: true },
  ),
);

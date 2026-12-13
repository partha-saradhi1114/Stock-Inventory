import mongoose from 'mongoose';

const stockLedgerSchema = new mongoose.Schema(
  {
    branchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch', required: true, index: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    batchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Batch', default: null },
    docType: { type: String, required: true },
    docNumber: { type: String, required: true, index: true },
    qtyChange: { type: Number, required: true },
    unitCost: { type: Number, default: 0 },
    notes: { type: String, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);

export const StockLedger = mongoose.model('StockLedger', stockLedgerSchema);

const counterSchema = new mongoose.Schema(
  {
    branchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch', required: true },
    docType: { type: String, required: true },
    financialYear: { type: String, required: true },
    seq: { type: Number, default: 0 },
  },
  { timestamps: true },
);
counterSchema.index({ branchId: 1, docType: 1, financialYear: 1 }, { unique: true });

export const DocumentCounter = mongoose.model('DocumentCounter', counterSchema);

const auditLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    action: { type: String, required: true },
    entity: { type: String, required: true },
    entityId: { type: String, default: '' },
    details: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
);

export const AuditLog = mongoose.model('AuditLog', auditLogSchema);

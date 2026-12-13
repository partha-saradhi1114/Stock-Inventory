import Branch from '../models/Branch.js';
import { DocumentCounter, StockLedger, AuditLog } from '../models/StockLedger.js';

export function getFinancialYear(date = new Date()) {
  const year = date.getFullYear();
  const month = date.getMonth(); // 0-indexed; April is 3
  const startYear = month >= 3 ? year : year - 1;
  const endYear = (startYear + 1).toString().slice(-2);
  return `${startYear}-${endYear}`;
}

export async function nextDocumentNumber(branchId, docType) {
  const branch = await Branch.findById(branchId).lean();
  if (!branch) {
    throw new Error('Branch not found');
  }
  const financialYear = getFinancialYear();
  const counter = await DocumentCounter.findOneAndUpdate(
    { branchId, docType, financialYear },
    { $inc: { seq: 1 } },
    { new: true, upsert: true },
  );
  const padded = String(counter.seq).padStart(5, '0');
  return `${branch.code}/${docType}/${financialYear}/${padded}`;
}

export async function postStockEntry({
  branchId,
  productId,
  batchId = null,
  docType = 'ADJ',
  qtyChange,
  unitCost = 0,
  notes = '',
  userId,
}) {
  if (!branchId || !productId || !qtyChange) {
    throw new Error('branchId, productId, and non-zero qtyChange are required');
  }

  const docNumber = await nextDocumentNumber(branchId, docType);
  const entry = await StockLedger.create({
    branchId,
    productId,
    batchId,
    docType,
    docNumber,
    qtyChange: Number(qtyChange),
    unitCost: Number(unitCost) || 0,
    notes,
    createdBy: userId,
  });

  await AuditLog.create({
    userId,
    action: 'POST_STOCK_ENTRY',
    entity: 'StockLedger',
    entityId: entry._id.toString(),
    details: { docNumber, docType, qtyChange, branchId, productId },
  });

  return entry;
}

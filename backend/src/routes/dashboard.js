import express from 'express';
import mongoose from 'mongoose';
import { requireAuth } from '../middleware/auth.js';
import { Batch, Product } from '../models/MasterModels.js';
import { StockLedger } from '../models/StockLedger.js';
import Branch from '../models/Branch.js';

const router = express.Router();
router.use(requireAuth);

router.get('/stats', async (req, res, next) => {
  try {
    const branchFilter = req.user.isOwner
      ? {}
      : { branchId: { $in: req.user.branchIds } };

    const [productCount, branchCount, ledgerCount, recentMovements] = await Promise.all([
      Product.countDocuments({ isActive: true }),
      Branch.countDocuments({ isActive: true }),
      StockLedger.countDocuments(branchFilter),
      StockLedger.find(branchFilter)
        .populate('productId', 'name sku')
        .populate('branchId', 'name code')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
    ]);

    res.json({
      productCount,
      branchCount,
      ledgerCount,
      recentMovements: recentMovements.filter((m) => m.productId),
    });
  } catch (err) {
    next(err);
  }
});

router.get('/alerts', async (req, res, next) => {
  try {
    const now = new Date();
    const sixMonthsLater = new Date(now);
    sixMonthsLater.setMonth(sixMonthsLater.getMonth() + 6);

    const branchMatch = req.user.isOwner
      ? {}
      : {
          branchId: {
            $in: req.user.branchIds.map((id) => new mongoose.Types.ObjectId(id)),
          },
        };

    const [expiringRaw, stockSummary] = await Promise.all([
      Batch.find({
        ...branchMatch,
        isActive: true,
        expiryDate: { $ne: null, $gte: now, $lte: sixMonthsLater },
      })
        .populate('productId', 'name sku')
        .populate('branchId', 'name code')
        .sort({ expiryDate: 1 })
        .limit(50)
        .lean(),
      StockLedger.aggregate([
        { $match: branchMatch },
        {
          $group: {
            _id: { branchId: '$branchId', productId: '$productId' },
            onHand: { $sum: '$qtyChange' },
          },
        },
        {
          $lookup: {
            from: 'products',
            localField: '_id.productId',
            foreignField: '_id',
            as: 'product',
          },
        },
        { $unwind: '$product' },
        { $match: { 'product.isActive': { $ne: false } } },
        {
          $lookup: {
            from: 'branches',
            localField: '_id.branchId',
            foreignField: '_id',
            as: 'branch',
          },
        },
        { $unwind: '$branch' },
        {
          $match: {
            $expr: { $lte: ['$onHand', '$product.reorderLevel'] },
          },
        },
        { $sort: { onHand: 1 } },
        { $limit: 50 },
      ]),
    ]);

    const expiringBatches = expiringRaw
      .filter((b) => b.productId && b.branchId)
      .map((b) => ({
      _id: b._id,
      batchNo: b.batchNo,
      expiryDate: b.expiryDate,
      daysLeft: Math.ceil((new Date(b.expiryDate) - now) / (1000 * 60 * 60 * 24)),
      productName: b.productId?.name || 'Unknown',
      sku: b.productId?.sku || '',
      branchName: b.branchId?.name || 'Unknown',
    }));

    const lowStockItems = stockSummary.map((s) => ({
      productName: s.product?.name || 'Unknown',
      sku: s.product?.sku || '',
      branchName: s.branch?.name || 'Unknown',
      onHand: s.onHand,
      reorderLevel: s.product?.reorderLevel ?? 0,
    }));

    res.json({ expiringBatches, lowStockItems });
  } catch (err) {
    next(err);
  }
});

export default router;

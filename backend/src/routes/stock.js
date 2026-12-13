import express from 'express';
import mongoose from 'mongoose';
import { requireAuth, requirePermission, requireBranchAccess } from '../middleware/auth.js';
import { StockLedger } from '../models/StockLedger.js';
import { postStockEntry } from '../services/ledgerService.js';

const router = express.Router();
router.use(requireAuth);

router.get('/inventory', async (req, res, next) => {
  try {
    const match = {};
    if (req.query.branchId) {
      match.branchId = new mongoose.Types.ObjectId(req.query.branchId);
    } else if (!req.user.isOwner) {
      match.branchId = {
        $in: req.user.branchIds.map((id) => new mongoose.Types.ObjectId(id)),
      };
    }

    const summary = await StockLedger.aggregate([
      { $match: match },
      {
        $group: {
          _id: { branchId: '$branchId', productId: '$productId' },
          onHand: { $sum: '$qtyChange' },
          lastMovementAt: { $max: '$createdAt' },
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
      { $unwind: { path: '$branch', preserveNullAndEmptyArrays: true } },
      { $sort: { 'product.name': 1 } },
    ]);

    res.json({ items: summary });
  } catch (err) {
    next(err);
  }
});

router.get('/ledger', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit || '25', 10)));
    const filter = {};

    if (req.query.branchId) {
      filter.branchId = req.query.branchId;
    } else if (!req.user.isOwner) {
      filter.branchId = { $in: req.user.branchIds };
    }
    if (req.query.productId) {
      filter.productId = req.query.productId;
    }

    const [items, total] = await Promise.all([
      StockLedger.find(filter)
        .populate('branchId', 'name code')
        .populate('productId', 'name sku unit')
        .populate('createdBy', 'name email')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      StockLedger.countDocuments(filter),
    ]);

    res.json({
      items: items.filter((row) => row.productId),
      total,
      page,
      limit,
    });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/entry',
  requirePermission('stock.entry.post'),
  requireBranchAccess(),
  async (req, res, next) => {
    try {
      const entry = await postStockEntry({
        ...req.body,
        userId: req.user.id,
      });
      res.status(201).json(entry);
    } catch (err) {
      next(err);
    }
  },
);

export default router;

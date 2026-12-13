import express from 'express';
import { requireAuth, requirePermission } from '../middleware/auth.js';
import {
  Brand,
  Category,
  Company,
  Customer,
  Supplier,
  Product,
  Batch,
} from '../models/MasterModels.js';
import { StockLedger } from '../models/StockLedger.js';

const router = express.Router();

const MODEL_MAP = {
  brands: { model: Brand, perm: 'master.brands' },
  categories: { model: Category, perm: 'master.categories' },
  companies: { model: Company, perm: 'master.companies' },
  customers: { model: Customer, perm: 'master.customers' },
  suppliers: { model: Supplier, perm: 'master.suppliers' },
  products: { model: Product, perm: 'master.products' },
  batches: { model: Batch, perm: 'master.batches' },
};

router.use(requireAuth);

router.post('/products/import', requirePermission('master.products.write'), async (req, res, next) => {
  try {
    const rows = Array.isArray(req.body?.items) ? req.body.items : [];
    if (rows.length === 0) {
      return res.status(400).json({ error: 'No product rows provided' });
    }

    const ops = [];
    for (const row of rows) {
      const name = String(row.name || '').trim();
      const sku = String(row.sku || '').trim();
      if (!name || !sku) continue;
      ops.push({
        updateOne: {
          filter: { sku },
          update: {
            $set: {
              name,
              sku,
              unit: String(row.unit || 'PCS').trim() || 'PCS',
              reorderLevel: Number(row.reorderLevel || 0) || 0,
              description: String(row.description || '').trim(),
              isActive: true,
            },
          },
          upsert: true,
        },
      });
    }

    if (ops.length === 0) {
      return res.status(400).json({ error: 'No valid rows (name and sku are required)' });
    }

    const result = await Product.bulkWrite(ops, { ordered: false });
    res.json({
      imported: (result.upsertedCount || 0) + (result.modifiedCount || 0),
      totalProcessed: ops.length,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:resource', async (req, res, next) => {
  try {
    const entry = MODEL_MAP[req.params.resource];
    if (!entry) return res.status(404).json({ error: 'Unknown master resource' });

    const page = Math.max(1, parseInt(req.query.page || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit || '20', 10)));
    const search = (req.query.search || '').trim();

    const filter = {
      isActive: { $ne: false },
      ...(search
        ? {
            $or: [
              { name: { $regex: search, $options: 'i' } },
              { code: { $regex: search, $options: 'i' } },
              { sku: { $regex: search, $options: 'i' } },
              { batchNo: { $regex: search, $options: 'i' } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      entry.model
        .find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      entry.model.countDocuments(filter),
    ]);

    res.json({ items, total, page, limit });
  } catch (err) {
    next(err);
  }
});

router.post('/:resource', async (req, res, next) => {
  try {
    const entry = MODEL_MAP[req.params.resource];
    if (!entry) return res.status(404).json({ error: 'Unknown master resource' });

    return requirePermission(`${entry.perm}.write`)(req, res, async () => {
      const created = await entry.model.create(req.body);
      res.status(201).json(created);
    });
  } catch (err) {
    next(err);
  }
});

router.put('/:resource/:id', async (req, res, next) => {
  try {
    const entry = MODEL_MAP[req.params.resource];
    if (!entry) return res.status(404).json({ error: 'Unknown master resource' });

    return requirePermission(`${entry.perm}.write`)(req, res, async () => {
      const updated = await entry.model.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
      });
      if (!updated) return res.status(404).json({ error: 'Record not found' });
      res.json(updated);
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/:resource/:id', async (req, res, next) => {
  try {
    const entry = MODEL_MAP[req.params.resource];
    if (!entry) return res.status(404).json({ error: 'Unknown master resource' });

    return requirePermission(`${entry.perm}.write`)(req, res, async () => {
      if (req.params.resource === 'products') {
        const updated = await Product.findByIdAndUpdate(
          req.params.id,
          { isActive: false },
          { new: true },
        );
        if (!updated) return res.status(404).json({ error: 'Record not found' });
        await Batch.updateMany({ productId: req.params.id }, { isActive: false });
        return res.json({ ok: true });
      }
      const deleted = await entry.model.findByIdAndDelete(req.params.id);
      if (!deleted) return res.status(404).json({ error: 'Record not found' });
      res.json({ ok: true });
    });
  } catch (err) {
    next(err);
  }
});

export default router;

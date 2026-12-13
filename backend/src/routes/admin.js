import express from 'express';
import { requireAuth, requirePermission } from '../middleware/auth.js';
import User from '../models/User.js';
import Role from '../models/Role.js';
import Branch from '../models/Branch.js';
import { AuditLog } from '../models/StockLedger.js';

const router = express.Router();
router.use(requireAuth);

router.get('/branches', async (req, res, next) => {
  try {
    const filter = req.user.isOwner ? {} : { _id: { $in: req.user.branchIds } };
    const branches = await Branch.find(filter).sort({ name: 1 }).lean();
    res.json({ items: branches });
  } catch (err) {
    next(err);
  }
});

router.post('/branches', requirePermission('admin.branches.write'), async (req, res, next) => {
  try {
    const branch = await Branch.create(req.body);
    res.status(201).json(branch);
  } catch (err) {
    next(err);
  }
});

router.get('/roles', requirePermission('admin.roles.read'), async (_req, res, next) => {
  try {
    const roles = await Role.find().sort({ name: 1 }).lean();
    res.json({ items: roles });
  } catch (err) {
    next(err);
  }
});

router.post('/roles', requirePermission('admin.roles.write'), async (req, res, next) => {
  try {
    const role = await Role.create(req.body);
    res.status(201).json(role);
  } catch (err) {
    next(err);
  }
});

router.get('/users', requirePermission('admin.users.read'), async (_req, res, next) => {
  try {
    const users = await User.find()
      .select('-passwordHash')
      .populate('roleId', 'name')
      .populate('branchIds', 'name code')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ items: users });
  } catch (err) {
    next(err);
  }
});

router.get('/audit-logs', requirePermission('admin.audit.read'), async (_req, res, next) => {
  try {
    const logs = await AuditLog.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    res.json({ items: logs });
  } catch (err) {
    next(err);
  }
});

export default router;

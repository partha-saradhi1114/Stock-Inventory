import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Role from '../models/Role.js';
import Branch from '../models/Branch.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

function signToken(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const userCount = await User.countDocuments();
    let role = await Role.findOne({ name: userCount === 0 ? 'Owner' : 'Staff' });
    if (!role && userCount === 0) {
      role = await Role.create({
        name: 'Owner',
        description: 'Full system access',
        isOwner: true,
        permissions: ['*'],
      });
    }

    const branches = await Branch.find({ isActive: true }).select('_id').lean();
    const passwordHash = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      roleId: role?._id || null,
      branchIds: branches.map((b) => b._id),
      isOwner: userCount === 0,
    });

    const token = signToken(user._id.toString());
    res.status(201).json({
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        isOwner: user.isOwner,
        permissions: role?.permissions || [],
        branchIds: user.branchIds.map((id) => id.toString()),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    if (!user.isActive) {
      return res.status(403).json({ error: 'Account is disabled' });
    }

    const role = user.roleId ? await Role.findById(user.roleId).lean() : null;
    const token = signToken(user._id.toString());

    res.json({
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        isOwner: Boolean(role?.isOwner || user.isOwner),
        permissions: role?.permissions || [],
        branchIds: (user.branchIds || []).map((id) => id.toString()),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

export default router;

import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Role from '../models/Role.js';

export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub).select('-passwordHash').lean();
    if (!user || user.isActive === false) {
      return res.status(401).json({ error: 'Invalid or inactive user' });
    }

    const role = user.roleId ? await Role.findById(user.roleId).lean() : null;
    req.user = {
      ...user,
      id: user._id.toString(),
      isOwner: Boolean(role?.isOwner || user.isOwner),
      permissions: role?.permissions || [],
      branchIds: (user.branchIds || []).map((id) => id.toString()),
    };
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

export function requirePermission(permissionCode) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    if (req.user.isOwner || req.user.permissions.includes(permissionCode)) {
      return next();
    }
    return res.status(403).json({ error: `Missing permission: ${permissionCode}` });
  };
}

export function requireBranchAccess(branchId) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    if (req.user.isOwner) return next();
    const targetBranch = branchId || req.body?.branchId || req.query?.branchId;
    if (targetBranch && !req.user.branchIds.includes(String(targetBranch))) {
      return res.status(403).json({ error: 'No access to this branch' });
    }
    next();
  };
}

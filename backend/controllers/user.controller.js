import { AdminUser } from '../models/AdminUser.model.js';
import { ApiResponse } from '../utils/apiResponse.js';
import {
  ALL_PERMISSIONS,
  PERMISSION_GROUPS,
  ROLE_PRESETS,
  sanitizePermissions,
} from '../constants/permissions.js';

const ALLOWED_ROLES = ['superadmin', 'admin', 'editor', 'seo_manager', 'lead_manager', 'custom'];

const serializeUser = (u) => ({
  _id: u._id,
  id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  isActive: u.isActive !== false,
  permissions:
    u.role === 'superadmin'
      ? ALL_PERMISSIONS
      : Array.isArray(u.permissions)
        ? u.permissions
        : [],
  lastLogin: u.lastLogin,
  createdAt: u.createdAt,
  updatedAt: u.updatedAt,
});

/**
 * GET /api/v1/users/meta
 * Returns permission definitions & role presets for the RBAC UI
 */
export const getRbacMeta = async (req, res) => {
  return ApiResponse.success(
    res,
    {
      permissions: ALL_PERMISSIONS,
      permissionGroups: PERMISSION_GROUPS,
      rolePresets: ROLE_PRESETS,
    },
    'RBAC metadata retrieved.'
  );
};

/**
 * GET /api/v1/users
 * List all admin panel users
 */
export const listUsers = async (req, res, next) => {
  try {
    const users = await AdminUser.find()
      .select('-password')
      .sort({ createdAt: -1 })
      .lean();
    return ApiResponse.success(
      res,
      { users: users.map(serializeUser) },
      'Admin users retrieved.'
    );
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/users
 * Create a new admin user with assigned role & permissions
 */
export const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role = 'custom', permissions = [], isActive = true } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return ApiResponse.error(res, 'Name, email, and password are required.', 400);
    }

    if (String(password).length < 6) {
      return ApiResponse.error(res, 'Password must be at least 6 characters long.', 400);
    }

    const normalizedRole = ALLOWED_ROLES.includes(role) ? role : 'custom';

    // Only a superadmin can create another superadmin
    if (normalizedRole === 'superadmin' && req.admin.role !== 'superadmin') {
      return ApiResponse.error(res, 'Only a Super Admin can assign the Super Admin role.', 403);
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await AdminUser.findOne({ email: normalizedEmail });
    if (existing) {
      return ApiResponse.error(res, 'An account with this email already exists.', 409);
    }

    let finalPermissions =
      normalizedRole === 'superadmin'
        ? [...ALL_PERMISSIONS]
        : sanitizePermissions(
            Array.isArray(permissions) && permissions.length > 0
              ? permissions
              : ROLE_PRESETS[normalizedRole] || []
          );

    // Non-superadmin users with 'users' permission cannot escalate others to hold 'users'
    if (req.admin.role !== 'superadmin') {
      finalPermissions = finalPermissions.filter((p) => p !== 'users');
    }

    const user = await AdminUser.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: normalizedRole,
      permissions: finalPermissions,
      isActive: Boolean(isActive),
    });

    return ApiResponse.success(
      res,
      { user: serializeUser(user) },
      `User "${user.name}" created successfully.`,
      201
    );
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/v1/users/:id
 * Update user details, role, permissions, active status, or password
 */
export const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email, password, role, permissions, isActive } = req.body;

    const target = await AdminUser.findById(id).select('+password');
    if (!target) {
      return ApiResponse.error(res, 'User not found.', 404);
    }

    const isSelf = String(target._id) === String(req.admin._id);

    // Only superadmin can edit a superadmin account
    if (target.role === 'superadmin' && req.admin.role !== 'superadmin') {
      return ApiResponse.error(res, 'Only a Super Admin can modify a Super Admin account.', 403);
    }

    if (role !== undefined) {
      const normalizedRole = ALLOWED_ROLES.includes(role) ? role : 'custom';
      if (normalizedRole === 'superadmin' && req.admin.role !== 'superadmin') {
        return ApiResponse.error(res, 'Only a Super Admin can assign the Super Admin role.', 403);
      }
      if (isSelf && target.role === 'superadmin' && normalizedRole !== 'superadmin') {
        return ApiResponse.error(res, 'You cannot remove your own Super Admin role.', 400);
      }
      if (target.role === 'superadmin' && normalizedRole !== 'superadmin') {
        const superCount = await AdminUser.countDocuments({ role: 'superadmin', isActive: { $ne: false } });
        if (superCount <= 1) {
          return ApiResponse.error(res, 'Cannot demote the last active Super Admin.', 400);
        }
      }
      target.role = normalizedRole;
    }

    if (isActive !== undefined) {
      const nextActive = Boolean(isActive);
      if (isSelf && !nextActive) {
        return ApiResponse.error(res, 'You cannot deactivate your own account.', 400);
      }
      if (target.role === 'superadmin' && !nextActive) {
        const superCount = await AdminUser.countDocuments({ role: 'superadmin', isActive: { $ne: false } });
        if (superCount <= 1) {
          return ApiResponse.error(res, 'Cannot deactivate the last active Super Admin.', 400);
        }
      }
      target.isActive = nextActive;
    }

    if (name !== undefined && name.trim()) {
      target.name = name.trim();
    }

    if (email !== undefined && email.trim()) {
      const normalizedEmail = email.trim().toLowerCase();
      if (normalizedEmail !== target.email) {
        const exists = await AdminUser.findOne({ email: normalizedEmail, _id: { $ne: target._id } });
        if (exists) {
          return ApiResponse.error(res, 'Another account already uses this email.', 409);
        }
        target.email = normalizedEmail;
      }
    }

    if (permissions !== undefined || target.role === 'superadmin') {
      let nextPerms =
        target.role === 'superadmin'
          ? [...ALL_PERMISSIONS]
          : sanitizePermissions(permissions);

      if (req.admin.role !== 'superadmin') {
        nextPerms = nextPerms.filter((p) => p !== 'users');
      }
      target.permissions = nextPerms;
    }

    if (password && String(password).trim().length > 0) {
      if (String(password).length < 6) {
        return ApiResponse.error(res, 'New password must be at least 6 characters long.', 400);
      }
      target.password = password;
    }

    await target.save();

    return ApiResponse.success(
      res,
      { user: serializeUser(target) },
      `User "${target.name}" updated successfully.`
    );
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/v1/users/:id
 * Delete an admin user (cannot delete self or last active superadmin)
 */
export const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const target = await AdminUser.findById(id);
    if (!target) {
      return ApiResponse.error(res, 'User not found.', 404);
    }

    if (String(target._id) === String(req.admin._id)) {
      return ApiResponse.error(res, 'You cannot delete your own account.', 400);
    }

    if (target.role === 'superadmin') {
      if (req.admin.role !== 'superadmin') {
        return ApiResponse.error(res, 'Only a Super Admin can delete a Super Admin account.', 403);
      }
      const superCount = await AdminUser.countDocuments({ role: 'superadmin', isActive: { $ne: false } });
      if (superCount <= 1) {
        return ApiResponse.error(res, 'Cannot delete the last active Super Admin.', 400);
      }
    }

    await AdminUser.deleteOne({ _id: target._id });

    return ApiResponse.success(res, null, `User "${target.name}" deleted successfully.`);
  } catch (error) {
    next(error);
  }
};

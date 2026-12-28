import React, { useState, useEffect, useMemo } from 'react';
import {
  ShieldCheck,
  UserPlus,
  Edit3,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
  Search,
  KeyRound,
  Lock,
  UserCheck,
  UserX,
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import { userApi } from '../../api';
import { useAdminAuth } from '../context/AdminAuthContext';
import '../styles/AdminUsersManager.css';

const ROLE_LABELS = {
  superadmin: 'Super Admin',
  admin: 'Admin',
  editor: 'Content Editor',
  seo_manager: 'SEO Manager',
  lead_manager: 'Lead Manager',
  custom: 'Custom Access',
};

const EMPTY_FORM = {
  name: '',
  email: '',
  password: '',
  role: 'custom',
  permissions: ['overview'],
  isActive: true,
};

export default function AdminUsersManager() {
  const { admin: currentAdmin, isSuperAdmin } = useAdminAuth();

  const [users, setUsers] = useState([]);
  const [permissionGroups, setPermissionGroups] = useState([]);
  const [rolePresets, setRolePresets] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState(null);
  const [error, setError] = useState(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState(null);

  const showNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 4000);
  };

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [metaRes, usersRes] = await Promise.all([
        userApi.getMeta(),
        userApi.getUsers(),
      ]);
      if (metaRes?.success && metaRes?.data) {
        setPermissionGroups(metaRes.data.permissionGroups || []);
        setRolePresets(metaRes.data.rolePresets || {});
      }
      if (usersRes?.success && Array.isArray(usersRes?.data?.users)) {
        setUsers(usersRes.data.users);
      }
    } catch (err) {
      setError(err.message || 'Failed to load admin users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        ROLE_LABELS[u.role]?.toLowerCase().includes(q)
    );
  }, [users, search]);

  const stats = useMemo(() => {
    const total = users.length;
    const active = users.filter((u) => u.isActive !== false).length;
    const superAdmins = users.filter((u) => u.role === 'superadmin').length;
    return { total, active, inactive: total - active, superAdmins };
  }, [users]);

  const openCreateModal = () => {
    setEditingUser(null);
    setForm({ ...EMPTY_FORM, role: 'editor', permissions: [...(rolePresets.editor || ['overview'])] });
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (u) => {
    setEditingUser(u);
    setForm({
      name: u.name || '',
      email: u.email || '',
      password: '',
      role: u.role || 'custom',
      permissions: Array.isArray(u.permissions) ? [...u.permissions] : [],
      isActive: u.isActive !== false,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingUser(null);
    setFormError(null);
  };

  const handleRoleChange = (nextRole) => {
    const preset = rolePresets[nextRole];
    setForm((prev) => ({
      ...prev,
      role: nextRole,
      permissions:
        nextRole === 'custom'
          ? prev.permissions
          : Array.isArray(preset)
            ? [...preset]
            : prev.permissions,
    }));
  };

  const togglePermission = (key) => {
    if (form.role === 'superadmin') return;
    if (key === 'users' && !isSuperAdmin) return;

    setForm((prev) => {
      const exists = prev.permissions.includes(key);
      const nextPerms = exists
        ? prev.permissions.filter((p) => p !== key)
        : [...prev.permissions, key];
      return {
        ...prev,
        role: 'custom',
        permissions: nextPerms,
      };
    });
  };

  const toggleGroupPermissions = (group) => {
    if (form.role === 'superadmin') return;
    const keys = group.items
      .map((i) => i.key)
      .filter((k) => k !== 'users' || isSuperAdmin);
    if (keys.length === 0) return;

    const allSelected = keys.every((k) => form.permissions.includes(k));
    setForm((prev) => {
      const nextSet = new Set(prev.permissions);
      if (allSelected) {
        keys.forEach((k) => nextSet.delete(k));
      } else {
        keys.forEach((k) => nextSet.add(k));
      }
      return {
        ...prev,
        role: 'custom',
        permissions: Array.from(nextSet),
      };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError(null);

    if (!form.name.trim() || !form.email.trim()) {
      setFormError('Name and email are required.');
      return;
    }
    if (!editingUser && (!form.password || form.password.length < 6)) {
      setFormError('Password must be at least 6 characters for new users.');
      return;
    }
    if (editingUser && form.password && form.password.length < 6) {
      setFormError('New password must be at least 6 characters.');
      return;
    }
    if (form.role !== 'superadmin' && form.permissions.length === 0) {
      setFormError('Assign at least one module permission.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        role: form.role,
        permissions: form.permissions,
        isActive: form.isActive,
      };
      if (form.password.trim()) {
        payload.password = form.password;
      }

      if (editingUser) {
        const res = await userApi.updateUser(editingUser._id || editingUser.id, payload);
        if (res?.success && res?.data?.user) {
          setUsers((prev) =>
            prev.map((u) => (u._id === (editingUser._id || editingUser.id) ? res.data.user : u))
          );
          showNotice(res.message || 'User updated.');
          closeModal();
        }
      } else {
        const res = await userApi.createUser(payload);
        if (res?.success && res?.data?.user) {
          setUsers((prev) => [res.data.user, ...prev]);
          showNotice(res.message || 'User created.');
          closeModal();
        }
      }
    } catch (err) {
      setFormError(err.message || 'Failed to save user.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (u) => {
    const id = u._id || u.id;
    const isSelf = id === (currentAdmin?._id || currentAdmin?.id);
    if (isSelf) {
      setError('You cannot deactivate your own account.');
      return;
    }
    try {
      const res = await userApi.updateUser(id, { isActive: !(u.isActive !== false) });
      if (res?.success && res?.data?.user) {
        setUsers((prev) => prev.map((item) => (item._id === id ? res.data.user : item)));
        showNotice(`Account "${u.name}" ${res.data.user.isActive ? 'activated' : 'deactivated'}.`);
      }
    } catch (err) {
      setError(err.message || 'Failed to update status.');
    }
  };

  const handleDelete = async (u) => {
    const id = u._id || u.id;
    if (!window.confirm(`Delete admin user "${u.name}" (${u.email})? This cannot be undone.`)) {
      return;
    }
    try {
      const res = await userApi.deleteUser(id);
      if (res?.success) {
        setUsers((prev) => prev.filter((item) => item._id !== id));
        showNotice(res.message || 'User deleted.');
      }
    } catch (err) {
      setError(err.message || 'Failed to delete user.');
    }
  };

  return (
    <AdminLayout activeTab="users">
      <div className="aum-container">
        {/* Header */}
        <div className="aum-header">
          <div>
            <h1 className="aum-title">
              <ShieldCheck size={26} color="#16a1ce" />
              <span>Users &amp; Access Control (RBAC)</span>
            </h1>
            <p className="aum-subtitle">
              Create admin users and assign exactly which modules each team member can manage.
            </p>
          </div>
          <button type="button" className="aum-btn-primary" onClick={openCreateModal}>
            <UserPlus size={16} />
            <span>Add New User</span>
          </button>
        </div>

        {/* Alerts */}
        {notice && (
          <div className="aum-alert aum-alert--success">
            <CheckCircle2 size={17} />
            <span>{notice}</span>
          </div>
        )}
        {error && (
          <div className="aum-alert aum-alert--error">
            <AlertCircle size={17} />
            <span>{error}</span>
          </div>
        )}

        {/* Stats Row */}
        <div className="aum-stats">
          <div className="aum-stat-card">
            <span className="aum-stat-val">{stats.total}</span>
            <span className="aum-stat-lbl">Total Admin Users</span>
          </div>
          <div className="aum-stat-card">
            <span className="aum-stat-val is-green">{stats.active}</span>
            <span className="aum-stat-lbl">Active Accounts</span>
          </div>
          <div className="aum-stat-card">
            <span className="aum-stat-val is-muted">{stats.inactive}</span>
            <span className="aum-stat-lbl">Suspended</span>
          </div>
          <div className="aum-stat-card">
            <span className="aum-stat-val is-blue">{stats.superAdmins}</span>
            <span className="aum-stat-lbl">Super Admins</span>
          </div>
        </div>

        {/* Search & Table */}
        <div className="aum-card">
          <div className="aum-toolbar">
            <div className="aum-search">
              <Search size={16} className="aum-search-icon" />
              <input
                type="text"
                placeholder="Search by name, email, or role..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <span className="aum-count">
              Showing {filteredUsers.length} of {users.length} users
            </span>
          </div>

          <div className="aum-table-wrap">
            {loading ? (
              <div className="aum-empty">Loading admin users...</div>
            ) : filteredUsers.length === 0 ? (
              <div className="aum-empty">No matching admin users found.</div>
            ) : (
              <table className="aum-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Role</th>
                    <th>Assigned Modules</th>
                    <th>Status</th>
                    <th>Last Login</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => {
                    const id = u._id || u.id;
                    const isSelf = id === (currentAdmin?._id || currentAdmin?.id);
                    const isSuper = u.role === 'superadmin';
                    const active = u.isActive !== false;
                    const perms = Array.isArray(u.permissions) ? u.permissions : [];

                    return (
                      <tr key={id}>
                        <td>
                          <div className="aum-user-cell">
                            <div className={`aum-avatar ${isSuper ? 'is-super' : ''}`}>
                              {(u.name || u.email || 'U').charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div className="aum-user-name">
                                {u.name}
                                {isSelf && <span className="aum-you-pill">You</span>}
                              </div>
                              <div className="aum-user-email">{u.email}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={`aum-role-badge aum-role-badge--${u.role}`}>
                            {ROLE_LABELS[u.role] || u.role}
                          </span>
                        </td>
                        <td>
                          {isSuper ? (
                            <span className="aum-perm-all">All Modules (Full Access)</span>
                          ) : (
                            <div className="aum-perm-pills">
                              {perms.slice(0, 4).map((p) => (
                                <span key={p} className="aum-perm-pill">{p}</span>
                              ))}
                              {perms.length > 4 && (
                                <span className="aum-perm-pill is-more">+{perms.length - 4} more</span>
                              )}
                              {perms.length === 0 && (
                                <span className="aum-perm-none">No access</span>
                              )}
                            </div>
                          )}
                        </td>
                        <td>
                          <button
                            type="button"
                            className={`aum-status-btn ${active ? 'is-active' : 'is-inactive'}`}
                            onClick={() => handleToggleActive(u)}
                            disabled={isSelf || (isSuper && !isSuperAdmin)}
                            title={isSelf ? 'Cannot deactivate yourself' : 'Toggle account status'}
                          >
                            {active ? <UserCheck size={13} /> : <UserX size={13} />}
                            <span>{active ? 'Active' : 'Suspended'}</span>
                          </button>
                        </td>
                        <td className="aum-date">
                          {u.lastLogin
                            ? new Date(u.lastLogin).toLocaleString('en-IN', {
                                dateStyle: 'medium',
                                timeStyle: 'short',
                              })
                            : 'Never'}
                        </td>
                        <td>
                          <div className="aum-actions">
                            <button
                              type="button"
                              className="aum-icon-btn"
                              onClick={() => openEditModal(u)}
                              disabled={isSuper && !isSuperAdmin}
                              title="Edit user & permissions"
                            >
                              <Edit3 size={15} />
                            </button>
                            <button
                              type="button"
                              className="aum-icon-btn is-danger"
                              onClick={() => handleDelete(u)}
                              disabled={isSelf || (isSuper && !isSuperAdmin)}
                              title={isSelf ? 'Cannot delete yourself' : 'Delete user'}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Create / Edit Modal */}
        {modalOpen && (
          <div className="aum-modal-backdrop" onClick={closeModal}>
            <div className="aum-modal" onClick={(e) => e.stopPropagation()}>
              <div className="aum-modal-head">
                <div>
                  <h2>{editingUser ? `Edit User: ${editingUser.name}` : 'Create Admin User'}</h2>
                  <p>Assign a role preset or customize exact module permissions below.</p>
                </div>
                <button type="button" className="aum-modal-close" onClick={closeModal}>
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSave} className="aum-modal-body">
                {formError && (
                  <div className="aum-alert aum-alert--error" style={{ marginBottom: 14 }}>
                    <AlertCircle size={16} />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="aum-form-grid">
                  <div className="aum-field">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g. Priya Sharma"
                      required
                    />
                  </div>
                  <div className="aum-field">
                    <label>Email Address *</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="e.g. priya@thebermedia.com"
                      required
                    />
                  </div>
                </div>

                <div className="aum-form-grid">
                  <div className="aum-field">
                    <label>
                      <KeyRound size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                      {editingUser ? 'New Password (leave blank to keep)' : 'Password * (min 6 chars)'}
                    </label>
                    <input
                      type="password"
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      placeholder={editingUser ? '••••••••' : 'Enter password'}
                      required={!editingUser}
                    />
                  </div>

                  <div className="aum-field">
                    <label>Role Preset</label>
                    <select
                      value={form.role}
                      onChange={(e) => handleRoleChange(e.target.value)}
                    >
                      {isSuperAdmin && <option value="superadmin">Super Admin (Full Access)</option>}
                      <option value="admin">Admin (All except Users)</option>
                      <option value="editor">Content Editor (Pages, Blog, FAQ)</option>
                      <option value="seo_manager">SEO Manager (SEO, Sitemap, Scripts, Blog)</option>
                      <option value="lead_manager">Lead Manager (Overview &amp; Inquiries)</option>
                      <option value="custom">Custom Permissions</option>
                    </select>
                  </div>
                </div>

                {/* Permission Matrix */}
                <div className="aum-perms-section">
                  <div className="aum-perms-head">
                    <span className="aum-perms-title">
                      <Lock size={14} />
                      Module Permissions
                    </span>
                    <span className="aum-perms-count">
                      {form.role === 'superadmin'
                        ? 'Full Access (All Modules)'
                        : `${form.permissions.length} modules selected`}
                    </span>
                  </div>

                  <div className="aum-perm-groups">
                    {permissionGroups.map((group) => {
                      const selectableKeys = group.items
                        .map((i) => i.key)
                        .filter((k) => k !== 'users' || isSuperAdmin);
                      const allChecked =
                        form.role === 'superadmin' ||
                        (selectableKeys.length > 0 &&
                          selectableKeys.every((k) => form.permissions.includes(k)));

                      return (
                        <div key={group.id} className="aum-perm-group">
                          <div className="aum-perm-group-head">
                            <strong>{group.label}</strong>
                            {form.role !== 'superadmin' && selectableKeys.length > 0 && (
                              <button
                                type="button"
                                className="aum-group-toggle"
                                onClick={() => toggleGroupPermissions(group)}
                              >
                                {allChecked ? 'Clear all' : 'Select all'}
                              </button>
                            )}
                          </div>
                          <div className="aum-perm-items">
                            {group.items.map((item) => {
                              const checked =
                                form.role === 'superadmin' ||
                                form.permissions.includes(item.key);
                              const locked =
                                form.role === 'superadmin' ||
                                (item.key === 'users' && !isSuperAdmin);

                              return (
                                <label
                                  key={item.key}
                                  className={`aum-perm-check ${checked ? 'is-checked' : ''} ${locked ? 'is-locked' : ''}`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    disabled={locked}
                                    onChange={() => togglePermission(item.key)}
                                  />
                                  <div>
                                    <span className="aum-perm-name">{item.label}</span>
                                    <span className="aum-perm-desc">{item.desc}</span>
                                  </div>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <label className="aum-active-toggle">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    disabled={
                      editingUser &&
                      (editingUser._id || editingUser.id) === (currentAdmin?._id || currentAdmin?.id)
                    }
                  />
                  <span>Account is active (user can sign in to the Admin Console)</span>
                </label>

                <div className="aum-modal-foot">
                  <button type="button" className="aum-btn-ghost" onClick={closeModal} disabled={saving}>
                    Cancel
                  </button>
                  <button type="submit" className="aum-btn-primary" disabled={saving}>
                    <ShieldCheck size={16} />
                    <span>{saving ? 'Saving...' : editingUser ? 'Save Changes' : 'Create User'}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

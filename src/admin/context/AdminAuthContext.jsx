import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../../api';

const AdminAuthContext = createContext(null);

export const AdminAuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => {
    return typeof window !== 'undefined' ? sessionStorage.getItem('ber_admin_token') : null;
  });

  const [admin, setAdmin] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = sessionStorage.getItem('ber_admin_user');
      try {
        return saved ? JSON.parse(saved) : null;
      } catch {
        return null;
      }
    }
    return null;
  });

  const [loading, setLoading] = useState(true);

  // Validate session on mount
  useEffect(() => {
    const verifySession = async () => {
      const storedToken = sessionStorage.getItem('ber_admin_token');
      if (storedToken) {
        try {
          const res = await authApi.getMe();
          if (res.success && res.data?.admin) {
            setAdmin(res.data.admin);
            sessionStorage.setItem('ber_admin_user', JSON.stringify(res.data.admin));
          }
        } catch (err) {
          console.warn('Session verification failed:', err.message);
          logout();
        }
      }
      setLoading(false);
    };

    verifySession();
  }, []);

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    if (res.success && res.data?.token) {
      const { token: jwtToken, admin: adminData } = res.data;
      
      // Store in Session Storage (as required)
      sessionStorage.setItem('ber_admin_token', jwtToken);
      sessionStorage.setItem('ber_admin_user', JSON.stringify(adminData));

      setToken(jwtToken);
      setAdmin(adminData);
      return res;
    }
    throw new Error(res.message || 'Login failed.');
  };

  const logout = () => {
    sessionStorage.removeItem('ber_admin_token');
    sessionStorage.removeItem('ber_admin_user');
    setToken(null);
    setAdmin(null);
  };

  const isSuperAdmin = admin?.role === 'superadmin';

  const hasPermission = (permission) => {
    if (!admin) return false;
    if (isSuperAdmin) return true;
    if (!permission) return true;
    const perms = Array.isArray(admin.permissions) ? admin.permissions : [];
    if (Array.isArray(permission)) {
      return permission.some((p) => perms.includes(p));
    }
    return perms.includes(permission);
  };

  const getFirstAllowedPath = () => {
    const order = [
      { perm: 'overview', path: '/admin/dashboard' },
      { perm: 'leads', path: '/admin/inquiries' },
      { perm: 'hero', path: '/admin/hero' },
      { perm: 'about', path: '/admin/about' },
      { perm: 'services', path: '/admin/services' },
      { perm: 'showcase', path: '/admin/showcase' },
      { perm: 'portfolio', path: '/admin/portfolio' },
      { perm: 'festive', path: '/admin/festive' },
      { perm: 'blogs', path: '/admin/blogs' },
      { perm: 'categories', path: '/admin/categories' },
      { perm: 'faqs', path: '/admin/faqs' },
      { perm: 'seo', path: '/admin/seo' },
      { perm: 'sitemap', path: '/admin/seo?tab=sitemap' },
      { perm: 'scripts', path: '/admin/seo/scripts' },
      { perm: 'users', path: '/admin/users' },
    ];
    const match = order.find((item) => hasPermission(item.perm));
    return match ? match.path : '/admin/login';
  };

  const value = {
    token,
    admin,
    isAuthenticated: Boolean(token && admin),
    isSuperAdmin,
    hasPermission,
    getFirstAllowedPath,
    loading,
    login,
    logout,
  };

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
};

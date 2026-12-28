import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FileText,
  Layers,
  ShieldCheck,
  Activity,
  LogOut,
  X,
  User,
  Sparkles,
  Info,
  Award,
  ChevronDown,
  Globe,
  HelpCircle,
  Briefcase,
  FileCode,
  Code,
  BookOpen,
  Search,
  UserCog
} from 'lucide-react';

import { useAdminAuth } from '../context/AdminAuthContext';
import '../styles/AdminSidebar.css';

const MENU_GROUPS = [
  {
    id: 'landing',
    label: 'Landing Page',
    icon: Globe,
    items: [
      { id: 'hero', perm: 'hero', label: 'Home Hero Section', icon: Sparkles, path: '/admin/hero' },
      { id: 'about', perm: 'about', label: 'About BER Manager', icon: Info, path: '/admin/about' },
      { id: 'services', perm: 'services', label: 'Services & Tabs Manager', icon: Layers, path: '/admin/services' },
      { id: 'showcase', perm: 'showcase', label: 'Clients & Showcase', icon: Award, path: '/admin/showcase' },
      { id: 'portfolio', perm: 'portfolio', label: 'Portfolio & Projects', icon: Briefcase, path: '/admin/portfolio' },
      { id: 'festive', perm: 'festive', label: 'Festive & Seasonal', icon: Sparkles, path: '/admin/festive' },
    ],
  },
  {
    id: 'content',
    label: 'Content & Blog',
    icon: BookOpen,
    items: [
      { id: 'blogs', perm: 'blogs', label: 'Articles & Content Hub', icon: FileText, path: '/admin/blogs' },
      { id: 'categories', perm: 'categories', label: 'Taxonomy & Categories', icon: Layers, path: '/admin/categories' },
      { id: 'faqs', perm: 'faqs', label: 'FAQ Manager', icon: HelpCircle, path: '/admin/faqs' },
    ],
  },
  {
    id: 'seo-group',
    label: 'SEO & Tracking',
    icon: Search,
    items: [
      { id: 'seo', perm: 'seo', label: 'Google SEO & Schema', icon: Globe, path: '/admin/seo' },
      { id: 'sitemap', perm: 'sitemap', label: 'XML Sitemap & Index', icon: FileCode, path: '/admin/seo?tab=sitemap' },
      { id: 'scripts', perm: 'scripts', label: 'Tracking & GTM Scripts', icon: Code, path: '/admin/seo/scripts' },
    ],
  },
  {
    id: 'administration',
    label: 'Administration',
    icon: ShieldCheck,
    items: [
      { id: 'users', perm: 'users', label: 'Users & Access (RBAC)', icon: UserCog, path: '/admin/users' },
    ],
  },
];

const isSubItemActive = (item, pathname, search) => {
  const isSitemapTab = new URLSearchParams(search).get('tab') === 'sitemap';

  if (item.id === 'seo') {
    return pathname === '/admin/seo' && !isSitemapTab;
  }
  if (item.id === 'sitemap') {
    return pathname === '/admin/seo' && isSitemapTab;
  }
  if (item.id === 'scripts') {
    return pathname.startsWith('/admin/seo/scripts') || pathname.startsWith('/admin/scripts');
  }
  return pathname.startsWith(item.path);
};

export default function AdminSidebar({
  activeTab = 'overview',
  onSelectTab,
  sidebarOpen = false,
  onCloseSidebar,
  leadsCount = 0
}) {
  const { admin, logout, hasPermission } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const getInitialOpenGroups = () => {
    const map = {};
    for (const group of MENU_GROUPS) {
      map[group.id] = group.items.some((item) =>
        isSubItemActive(item, location.pathname, location.search)
      );
    }
    return map;
  };

  const [openGroups, setOpenGroups] = useState(getInitialOpenGroups);

  // Auto-expand the group matching the current route on navigation
  useEffect(() => {
    for (const group of MENU_GROUPS) {
      const hasActive = group.items.some((item) =>
        isSubItemActive(item, location.pathname, location.search)
      );
      if (hasActive) {
        setOpenGroups((prev) => (prev[group.id] ? prev : { ...prev, [group.id]: true }));
      }
    }
  }, [location.pathname, location.search]);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const isOnInquiriesPage = location.pathname.startsWith('/admin/inquiries');
  const seenNewCount = parseInt(localStorage.getItem('ber_inquiries_seen_new') || '0', 10) || 0;
  if (!isOnInquiriesPage && leadsCount < seenNewCount) {
    localStorage.setItem('ber_inquiries_seen_new', String(leadsCount));
  }
  const unseenLeadsCount = isOnInquiriesPage ? 0 : Math.max(0, leadsCount - seenNewCount);

  const navItems = [
    {
      id: 'overview',
      perm: 'overview',
      label: 'Executive Overview',
      icon: LayoutDashboard,
      path: '/admin/dashboard',
    },
    {
      id: 'leads',
      perm: 'leads',
      label: 'Client Inquiries',
      icon: Users,
      path: '/admin/inquiries',
      badge: unseenLeadsCount > 0 ? unseenLeadsCount : null,
      badgeColor: 'cyan',
    },
    {
      id: 'system',
      perm: null,
      label: 'System Status',
      icon: Activity,
      path: null,
    },
  ];

  const visibleTopNavItems = navItems.slice(0, 2).filter((item) => !item.perm || hasPermission(item.perm));
  const visibleGroups = MENU_GROUPS
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => hasPermission(item.perm)),
    }))
    .filter((group) => group.items.length > 0);

  const userInitial = admin?.name
    ? admin.name.charAt(0).toUpperCase()
    : admin?.email
      ? admin.email.charAt(0).toUpperCase()
      : '';

  const handleItemClick = (item) => {
    if (onSelectTab) onSelectTab(item.id);
    if (item.path) navigate(item.path);
    if (onCloseSidebar) onCloseSidebar();
  };

  const toggleGroup = (groupId) => {
    setOpenGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="asb-backdrop"
          onClick={onCloseSidebar}
          aria-hidden="true"
        />
      )}

      <aside className={`asb-sidebar ${sidebarOpen ? 'is-open' : ''}`}>

        {/* Brand */}
        <div className="asb-brand">
          <Link to="/admin/dashboard" className="asb-brand__link">
            <div className="asb-brand__icon-box">
              <ShieldCheck size={22} className="asb-brand__icon" />
            </div>

            <div className="asb-brand__text-box">
              <span className="asb-brand__name">BER SERVICES</span>
              <span className="asb-brand__tag">Admin Console</span>
            </div>
          </Link>

          <button
            type="button"
            className="asb-close-btn"
            onClick={onCloseSidebar}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <div className="asb-nav-section">
          <span className="asb-nav-heading">MAIN MENU</span>

          <nav className="asb-nav">

            {/* Primary Top Items */}
            {visibleTopNavItems.map((item) => {
              const Icon = item.icon;

              const isActive =
                activeTab === item.id ||
                (item.path &&
                  location.pathname.startsWith(item.path) &&
                  item.id !== 'overview') ||
                (item.id === 'overview' &&
                  location.pathname === '/admin/dashboard');

              return (
                <button
                  key={item.id}
                  type="button"
                  className={`asb-nav__item ${isActive ? 'is-active' : ''}`}
                  onClick={() => handleItemClick(item)}
                >
                  <Icon size={18} className="asb-nav__icon" />

                  <span className="asb-nav__label">
                    {item.label}
                  </span>

                  {item.badge && (
                    <span
                      className={`asb-badge asb-badge--${item.badgeColor || 'default'}`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}

            {/* Grouped Collapsible Parent Menus with Related Submenus */}
            {visibleGroups.map((group) => {
              const GroupIcon = group.icon;
              const isExpanded = !!openGroups[group.id];
              const isGroupActive = group.items.some((item) =>
                isSubItemActive(item, location.pathname, location.search)
              );

              return (
                <div
                  key={group.id}
                  className={`asb-landing-group ${isGroupActive ? 'is-active' : ''}`}
                >
                  <button
                    type="button"
                    className={`asb-nav__item asb-landing-toggle ${isGroupActive ? 'is-active' : ''}`}
                    onClick={() => toggleGroup(group.id)}
                    aria-expanded={isExpanded}
                  >
                    <GroupIcon size={18} className="asb-nav__icon" />

                    <span className="asb-nav__label">
                      {group.label}
                    </span>

                    <ChevronDown
                      size={16}
                      className={`asb-chevron ${isExpanded ? 'is-expanded' : ''}`}
                    />
                  </button>

                  {isExpanded && (
                    <div className="asb-submenu">
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        const isActive = isSubItemActive(
                          item,
                          location.pathname,
                          location.search
                        );

                        return (
                          <button
                            key={item.id}
                            type="button"
                            className={`asb-submenu__item ${isActive ? 'is-active' : ''}`}
                            onClick={() => handleItemClick(item)}
                          >
                            <Icon size={15} className="asb-submenu__icon" />
                            <span className="asb-nav__label">{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Remaining Navigation Items */}
            {navItems.slice(2).map((item) => {
              const Icon = item.icon;

              const isActive =
                activeTab === item.id ||
                (item.path && location.pathname.startsWith(item.path));

              return (
                <button
                  key={item.id}
                  type="button"
                  className={`asb-nav__item ${isActive ? 'is-active' : ''}`}
                  onClick={() => handleItemClick(item)}
                >
                  <Icon size={18} className="asb-nav__icon" />

                  <span className="asb-nav__label">
                    {item.label}
                  </span>
                </button>
              );
            })}

          </nav>
        </div>

        {/* User Profile */}
        <div className="asb-footer">
          <div className="asb-user-box">
            <div className="asb-avatar">
              {userInitial || <User size={16} />}
            </div>

            <div className="asb-user-info">
              <span className="asb-user-name">
                {admin?.name || admin?.email || ''}
              </span>

              <span className="asb-user-email">
                {admin?.email || ''}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="asb-logout-btn"
            onClick={handleLogout}
            title="Sign Out of Admin Console"
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>

      </aside>
    </>
  );
}

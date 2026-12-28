import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Globe,
  ExternalLink,
  Save,
  CheckCircle2,
  AlertCircle,
  UploadCloud,
  ChevronLeft,
  ChevronRight,
  X,
  Search,
  Eye,
  Sparkles,
  FileCode,
  Layers,
  Plus,
  Trash2,
  Copy,
  Check,
  RefreshCw,
  SlidersHorizontal,
  Link2,
  Code,
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import { seoApi, sitemapApi } from '../../api';
import { useAdminAuth } from '../context/AdminAuthContext';
import { buildPageSchema } from '../../utils/seoSchema';
import '../styles/AdminSeoManager.css';

const AVAILABLE_PAGES = [
  { key: 'home', label: 'Homepage (/)', path: '/' },
  { key: 'about', label: 'About Us (/about-us)', path: '/about-us' },
  { key: 'services', label: 'Services We Provide (/services-we-provide)', path: '/services-we-provide' },
  { key: 'portfolio', label: 'Showcase & Portfolio (/portfolio)', path: '/portfolio' },
  { key: 'news', label: 'News & Articles (/news-and-article)', path: '/news-and-article' },
  { key: 'contact', label: 'Contact Us (/contact-us)', path: '/contact-us' },
  { key: 'faq', label: 'Frequently Asked Questions (/faq)', path: '/faq' },
  { key: 'privacy', label: 'Privacy Policy (/privacy-policy)', path: '/privacy-policy' },
  { key: 'terms', label: 'Terms & Conditions (/terms-and-conditions)', path: '/terms-and-conditions' },
];

const INITIAL_SEO_STATE = {
  pageKey: 'home',
  pageName: 'Homepage (/)',
  pagePath: '/',
  title: '',
  description: '',
  keywords: [],
  canonicalUrl: '',
  robots: 'index, follow',
  status: 'active',
  ogTitle: '',
  ogDescription: '',
  ogImage: '',
  twitterCard: 'summary_large_image',
  schemaEnabled: true,
  schemaMode: 'auto',
  customSchema: '',
};

const SITEMAP_CATEGORIES = [
  { id: 'all', label: 'All Sitemapped URLs' },
  { id: 'core', label: 'Core Pages' },
  { id: 'service', label: 'Services' },
  { id: 'blog', label: 'Articles & Blogs' },
  { id: 'custom', label: 'Custom URLs' },
];

export default function AdminSeoManager() {
  const { hasPermission } = useAdminAuth();
  const canSeo = hasPermission('seo');
  const canSitemap = hasPermission('sitemap');
  const canScripts = hasPermission('scripts');

  const [searchParams, setSearchParams] = useSearchParams();
  const requestedSitemap = searchParams.get('tab') === 'sitemap';
  const initialTab = !canSeo && canSitemap ? 'sitemap' : requestedSitemap && canSitemap ? 'sitemap' : 'meta';
  const [activeTab, setActiveTab] = useState(initialTab); // 'meta' | 'sitemap'

  // --- Meta SEO State ---
  const [selectedPageKey, setSelectedPageKey] = useState('home');
  const [formData, setFormData] = useState(INITIAL_SEO_STATE);
  const [keywordInput, setKeywordInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState(null);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  // --- Dynamic Sitemap State ---
  const [sitemapEntries, setSitemapEntries] = useState([]);
  const [sitemapStats, setSitemapStats] = useState({
    totalCount: 0,
    includedCount: 0,
    excludedCount: 0,
    sitemapUrl: 'https://thebermedia.com/sitemap.xml',
  });
  const [sitemapLoading, setSitemapLoading] = useState(false);
  const [sitemapCategory, setSitemapCategory] = useState('all');
  const [sitemapSearch, setSitemapSearch] = useState('');
  const [sitemapSyncing, setSitemapSyncing] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedSchema, setCopiedSchema] = useState(false);

  // Custom Sitemap URL Modal State
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [customForm, setCustomForm] = useState({
    loc: '',
    title: '',
    priority: 0.8,
    changefreq: 'weekly',
  });
  const [customSaving, setCustomSaving] = useState(false);

  // Switch tab helper
  const handleTabSwitch = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  // Auto-dismiss notification
  const showNotification = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3800);
  };

  // 1. Load SEO data whenever selected page changes
  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);

    seoApi
      .getSeoByPage(selectedPageKey)
      .then((res) => {
        if (isMounted && res?.success && res?.data?.seo) {
          const loaded = res.data.seo;
          setFormData({
            ...INITIAL_SEO_STATE,
            ...loaded,
            keywords: Array.isArray(loaded.keywords) ? loaded.keywords : [],
            schemaEnabled: loaded.schemaEnabled !== false,
            schemaMode: loaded.schemaMode === 'custom' ? 'custom' : 'auto',
            customSchema: typeof loaded.customSchema === 'string' ? loaded.customSchema : '',
          });
        }
      })
      .catch((err) => {
        console.error('Failed to load SEO metadata:', err);
        if (isMounted) setError(err.message || 'Failed to load page SEO.');
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [selectedPageKey]);

  // 2. Load Sitemap data whenever activeTab === 'sitemap' or category filter changes
  const fetchSitemap = async () => {
    setSitemapLoading(true);
    try {
      const res = await sitemapApi.getAdminSitemap({
        category: sitemapCategory !== 'all' ? sitemapCategory : undefined,
        search: sitemapSearch || undefined,
      });
      if (res?.success && res?.data?.entries) {
        setSitemapEntries(res.data.entries);
        if (res.data.stats) {
          setSitemapStats(res.data.stats);
        }
      }
    } catch (err) {
      console.error('Failed to load sitemap entries:', err);
      showNotification(err.message || 'Failed to load sitemap entries.');
    } finally {
      setSitemapLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'sitemap') {
      fetchSitemap();
    }
  }, [activeTab, sitemapCategory]);

  // --- Meta Tags Handlers ---
  const handlePageChange = (e) => {
    setSelectedPageKey(e.target.value);
  };

  const handleAddKeyword = () => {
    const trimmed = keywordInput.trim().replace(/^,+|,+$/g, '');
    if (!trimmed) return;

    if (!formData.keywords.includes(trimmed)) {
      setFormData((prev) => ({
        ...prev,
        keywords: [...prev.keywords, trimmed],
      }));
    }
    setKeywordInput('');
  };

  const handleKeywordKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAddKeyword();
    }
  };

  const handleRemoveKeyword = (indexToRemove) => {
    setFormData((prev) => ({
      ...prev,
      keywords: prev.keywords.filter((_, idx) => idx !== indexToRemove),
    }));
  };

  const handleMoveKeyword = (index, direction) => {
    const newKeywords = [...formData.keywords];
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= newKeywords.length) return;
    const temp = newKeywords[index];
    newKeywords[index] = newKeywords[targetIndex];
    newKeywords[targetIndex] = temp;
    setFormData((prev) => ({ ...prev, keywords: newKeywords }));
  };

  const handleUploadOgImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
    if (!allowed.includes(file.type)) {
      setError('Please choose a valid image file (JPG, PNG, WebP, SVG).');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('Image must be under 10MB.');
      return;
    }

    const uploadData = new FormData();
    uploadData.append('image', file);

    setUploading(true);
    setError(null);
    try {
      const res = await seoApi.uploadImage(uploadData);
      if (res?.success && res?.data?.url) {
        setFormData((prev) => ({
          ...prev,
          ogImage: res.data.url,
        }));
        showNotification('Social sharing image uploaded successfully!');
      } else {
        throw new Error(res?.message || 'Failed to upload image.');
      }
    } catch (err) {
      console.error('Image upload failed:', err);
      setError(err.message || 'Image upload failed.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSaveSeo = async (e) => {
    e?.preventDefault?.();
    setSaving(true);
    setNotice(null);
    setError(null);

    const payload = {
      ...formData,
      pageKey: selectedPageKey,
      pageName: currentPage?.label || selectedPageKey,
      pagePath: currentPage?.path || '/',
      title: formData.title.trim(),
      description: formData.description.trim(),
      canonicalUrl: formData.canonicalUrl.trim(),
      ogTitle: (formData.ogTitle || formData.title).trim(),
      ogDescription: (formData.ogDescription || formData.description).trim(),
      ogImage: formData.ogImage.trim(),
      schemaEnabled: formData.schemaEnabled !== false,
      schemaMode: formData.schemaMode === 'custom' ? 'custom' : 'auto',
      customSchema: (formData.customSchema || '').trim(),
    };

    if (payload.schemaMode === 'custom' && payload.customSchema) {
      try {
        JSON.parse(payload.customSchema);
      } catch (jsonErr) {
        setSaving(false);
        setError(`Invalid Custom JSON-LD Schema: ${jsonErr.message}`);
        return;
      }
    }

    try {
      const res = await seoApi.updateSeo(selectedPageKey, payload);
      if (res?.success) {
        showNotification(`Google SEO & Meta updated for "${currentPage?.label || selectedPageKey}"!`);
      } else {
        throw new Error(res?.message || 'Failed to save SEO metadata.');
      }
    } catch (err) {
      console.error('Save SEO error:', err);
      setError(err.message || 'Failed to save SEO metadata.');
    } finally {
      setSaving(false);
    }
  };

  // --- Sitemap Handlers ---
  const handleToggleSitemapIncluded = async (entry) => {
    try {
      const updated = !entry.isIncluded;
      const res = await sitemapApi.updateEntry(entry._id, { isIncluded: updated });
      if (res?.success) {
        setSitemapEntries((prev) =>
          prev.map((item) => (item._id === entry._id ? { ...item, isIncluded: updated } : item))
        );
        setSitemapStats((prev) => ({
          ...prev,
          includedCount: updated ? prev.includedCount + 1 : prev.includedCount - 1,
          excludedCount: updated ? prev.excludedCount - 1 : prev.excludedCount + 1,
        }));
        showNotification(`URL "${entry.loc}" marked as ${updated ? 'Included in sitemap' : 'Excluded'}.`);
      }
    } catch (err) {
      showNotification('Failed to update sitemap inclusion status.');
    }
  };

  const handleUpdateSitemapPriority = async (entry, newPriority) => {
    try {
      const res = await sitemapApi.updateEntry(entry._id, { priority: parseFloat(newPriority) });
      if (res?.success) {
        setSitemapEntries((prev) =>
          prev.map((item) => (item._id === entry._id ? { ...item, priority: parseFloat(newPriority) } : item))
        );
        showNotification(`Priority for "${entry.loc}" set to ${newPriority}.`);
      }
    } catch (err) {
      showNotification('Failed to update priority.');
    }
  };

  const handleUpdateSitemapChangefreq = async (entry, newFreq) => {
    try {
      const res = await sitemapApi.updateEntry(entry._id, { changefreq: newFreq });
      if (res?.success) {
        setSitemapEntries((prev) =>
          prev.map((item) => (item._id === entry._id ? { ...item, changefreq: newFreq } : item))
        );
        showNotification(`Frequency for "${entry.loc}" set to ${newFreq}.`);
      }
    } catch (err) {
      showNotification('Failed to update frequency.');
    }
  };

  const handleSyncSitemap = async () => {
    setSitemapSyncing(true);
    try {
      const res = await sitemapApi.triggerSync();
      if (res?.success) {
        showNotification('Sitemap auto-sync complete! All services & blogs refreshed.');
        fetchSitemap();
      }
    } catch (err) {
      showNotification('Sync failed.');
    } finally {
      setSitemapSyncing(false);
    }
  };

  const handleCopySitemapUrl = () => {
    const url = `${window.location.origin}/sitemap.xml`;
    navigator.clipboard.writeText(url);
    setCopiedUrl(true);
    showNotification('Sitemap XML URL copied to clipboard!');
    setTimeout(() => setCopiedUrl(false), 2500);
  };

  const handleAddCustomEntry = async (e) => {
    e.preventDefault();
    if (!customForm.loc.trim()) {
      showNotification('URL path is required.');
      return;
    }

    setCustomSaving(true);
    try {
      const res = await sitemapApi.createCustomEntry({
        ...customForm,
        priority: parseFloat(customForm.priority) || 0.8,
      });
      if (res?.success) {
        showNotification(`Custom URL "${customForm.loc}" added to sitemap!`);
        setIsCustomModalOpen(false);
        setCustomForm({ loc: '', title: '', priority: 0.8, changefreq: 'weekly' });
        fetchSitemap();
      } else {
        throw new Error(res?.message || 'Failed to add custom URL.');
      }
    } catch (err) {
      showNotification(err.message || 'Failed to add URL.');
    } finally {
      setCustomSaving(false);
    }
  };

  const handleDeleteCustomEntry = async (entry) => {
    if (!window.confirm(`Delete custom sitemap URL "${entry.loc}"?`)) return;
    try {
      const res = await sitemapApi.deleteCustomEntry(entry._id);
      if (res?.success) {
        setSitemapEntries((prev) => prev.filter((item) => item._id !== entry._id));
        setSitemapStats((prev) => ({
          ...prev,
          totalCount: prev.totalCount - 1,
          includedCount: entry.isIncluded ? prev.includedCount - 1 : prev.includedCount,
          excludedCount: !entry.isIncluded ? prev.excludedCount - 1 : prev.excludedCount,
        }));
        showNotification(`Custom URL "${entry.loc}" removed.`);
      }
    } catch (err) {
      showNotification(err.message || 'Delete failed.');
    }
  };

  const currentPage = AVAILABLE_PAGES.find((p) => p.key === selectedPageKey);
  const titleLen = formData.title.length;
  const descLen = formData.description.length;

  const filteredSitemapEntries = sitemapEntries.filter((item) => {
    if (!sitemapSearch.trim()) return true;
    const q = sitemapSearch.toLowerCase().trim();
    return item.loc?.toLowerCase().includes(q) || item.title?.toLowerCase().includes(q);
  });

  return (
    <AdminLayout activeTab="seo">
      <div className="asm-seo-container">
        {/* Page Top Header */}
        <div className="asm-seo-header">
          <h1 className="asm-seo-header-title">
            <Globe size={26} color="#16a1ce" />
            <span>Search Engine Optimization & Google Meta</span>
          </h1>
          <p className="asm-seo-header-desc">
            Manage live Google SERP metadata, focus target keywords, Open Graph social cards, and dynamic XML Sitemap crawling.
          </p>
        </div>

        {/* Tab Switcher: Page Meta vs Dynamic XML Sitemap */}
        <div className="asm-nav-tabs">
          {canSeo && (
            <button
              type="button"
              className={`asm-nav-tab ${activeTab === 'meta' ? 'is-active' : ''}`}
              onClick={() => handleTabSwitch('meta')}
            >
              <Globe size={16} />
              <span>Page Meta Tags & SEO</span>
              <span className="asm-nav-tab-badge">9 Pages</span>
            </button>
          )}

          {canSitemap && (
            <button
              type="button"
              className={`asm-nav-tab ${activeTab === 'sitemap' ? 'is-active' : ''}`}
              onClick={() => handleTabSwitch('sitemap')}
            >
              <FileCode size={16} />
              <span>Dynamic XML Sitemap</span>
              <span className="asm-nav-tab-badge">
                {sitemapStats.includedCount > 0 ? `${sitemapStats.includedCount} Indexed` : 'Live XML'}
              </span>
            </button>
          )}

          {canScripts && (
            <a
              href="/admin/seo/scripts"
              className="asm-nav-tab"
              style={{ textDecoration: 'none' }}
            >
              <Code size={16} />
              <span>Tracking Scripts & GTM</span>
              <span className="asm-nav-tab-badge">GTM / GA4</span>
            </a>
          )}
        </div>

        {/* Alerts */}
        {notice && (
          <div className="asm-seo-alert asm-seo-alert--success">
            <CheckCircle2 size={18} />
            <span>{notice}</span>
          </div>
        )}
        {error && (
          <div className="asm-seo-alert asm-seo-alert--error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* ====================================================================
            VIEW 1: PAGE META TAGS & SEO EDITOR (FindInjuryCare Matching Layout)
            ==================================================================== */}
        {activeTab === 'meta' && (
          <div className="asm-seo-card">
            {/* Top Bar: Editing, Status, Live Link, Save Button */}
            <div className="asm-seo-topbar">
              <div className="asm-seo-topbar-left">
                <span className="asm-seo-editing-label">Editing:</span>
                <select
                  className="asm-seo-page-select"
                  value={selectedPageKey}
                  onChange={handlePageChange}
                  disabled={loading || saving}
                >
                  {AVAILABLE_PAGES.map((p) => (
                    <option key={p.key} value={p.key}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="asm-seo-topbar-right">
                {/* Status Dropdown */}
                <div className="asm-seo-status-group">
                  <span className="asm-seo-status-label">Status:</span>
                  <div className="asm-seo-status-pill">
                    <span className="asm-status-dot"></span>
                    <select
                      className="asm-seo-status-select"
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                {/* View Live Page Link */}
                <a
                  href={currentPage?.path || '/'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="asm-seo-live-btn"
                >
                  <span>View Live Page</span>
                  <ExternalLink size={13} />
                </a>

                {/* Save All Changes Button */}
                <button
                  type="button"
                  className="asm-seo-save-btn"
                  onClick={handleSaveSeo}
                  disabled={saving || loading}
                >
                  <Save size={15} />
                  <span>{saving ? 'Saving...' : 'Save All Changes'}</span>
                </button>
              </div>
            </div>

            {/* Form Fields Body */}
            <form onSubmit={handleSaveSeo} className="asm-seo-body">
              {/* 1. Meta Page Title */}
              <div className="asm-seo-field">
                <div className="asm-seo-label-row">
                  <label className="asm-seo-label">Meta Page Title</label>
                  <span className={`asm-seo-counter ${titleLen >= 50 && titleLen <= 70 ? 'is-good' : ''}`}>
                    {titleLen} / 60-70 characters recommended
                  </span>
                </div>
                <input
                  type="text"
                  className="asm-seo-input"
                  placeholder="e.g. Digital Solutions & Enterprise Web Engineering | BER Services"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              {/* 2. Meta Description */}
              <div className="asm-seo-field">
                <div className="asm-seo-label-row">
                  <label className="asm-seo-label">Meta Description</label>
                  <span className={`asm-seo-counter ${descLen >= 140 && descLen <= 165 ? 'is-good' : ''}`}>
                    {descLen} / 150-160 characters recommended
                  </span>
                </div>
                <textarea
                  className="asm-seo-textarea"
                  placeholder="Explore BER Services technology architectures, enterprise eCommerce development, and AI automations..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                />
              </div>

              {/* 3. Focus Target Keywords */}
              <div className="asm-seo-field">
                <div className="asm-seo-label-row">
                  <label className="asm-seo-label">Focus Target Keywords</label>
                  <span className="asm-seo-counter">
                    {formData.keywords.length} keywords • Drag or use &lt; &gt; to slide order
                  </span>
                </div>

                <div className="asm-seo-tag-box">
                  <div className="asm-seo-tag-list">
                    {formData.keywords.map((kw, idx) => (
                      <span key={idx} className="asm-seo-tag">
                        <span className="asm-tag-grip">⠿</span>
                        <span className="asm-tag-text">{kw}</span>
                        <div className="asm-tag-arrows">
                          <button
                            type="button"
                            className="asm-tag-arrow"
                            onClick={() => handleMoveKeyword(idx, -1)}
                            disabled={idx === 0}
                            title="Move left"
                          >
                            <ChevronLeft size={11} />
                          </button>
                          <button
                            type="button"
                            className="asm-tag-arrow"
                            onClick={() => handleMoveKeyword(idx, 1)}
                            disabled={idx === formData.keywords.length - 1}
                            title="Move right"
                          >
                            <ChevronRight size={11} />
                          </button>
                        </div>
                        <button
                          type="button"
                          className="asm-tag-remove"
                          onClick={() => handleRemoveKeyword(idx)}
                          title="Remove keyword"
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                  </div>

                  <input
                    type="text"
                    className="asm-seo-tag-input"
                    placeholder="Type keyword and press Enter (e.g. web development agency)..."
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    onKeyDown={handleKeywordKeyDown}
                    onBlur={handleAddKeyword}
                  />
                </div>
                <span className="asm-seo-hint">
                  💡 Drag tags or use &lt;&gt; buttons to slide keywords order forward & backward. Press Enter or comma to add.
                </span>
              </div>

              {/* 4. Canonical URL & Robots Indexing Grid */}
              <div className="asm-seo-row-2">
                <div className="asm-seo-field">
                  <label className="asm-seo-label">Canonical URL</label>
                  <input
                    type="url"
                    className="asm-seo-input"
                    placeholder="https://thebermedia.com/"
                    value={formData.canonicalUrl}
                    onChange={(e) => setFormData({ ...formData, canonicalUrl: e.target.value })}
                  />
                </div>

                <div className="asm-seo-field">
                  <label className="asm-seo-label">Robots Indexing</label>
                  <select
                    className="asm-seo-input"
                    value={formData.robots}
                    onChange={(e) => setFormData({ ...formData, robots: e.target.value })}
                  >
                    <option value="index, follow">Index, Follow (Standard SEO - Recommended)</option>
                    <option value="noindex, follow">Noindex, Follow (Hide from search, allow link crawling)</option>
                    <option value="index, nofollow">Index, Nofollow (Show in search, ignore links)</option>
                    <option value="noindex, nofollow">Noindex, Nofollow (Completely private)</option>
                  </select>
                </div>
              </div>

              {/* 5. Social Sharing Cards Section */}
              <div className="asm-seo-section-box">
                <h3 className="asm-seo-sec-title">
                  SOCIAL SHARING CARDS (WHATSAPP, FACEBOOK, TWITTER)
                </h3>

                <div className="asm-seo-row-2">
                  <div className="asm-seo-field">
                    <label className="asm-seo-label">Social Card Title (OG Title)</label>
                    <input
                      type="text"
                      className="asm-seo-input"
                      placeholder="Title displayed when shared on WhatsApp or social networks"
                      value={formData.ogTitle}
                      onChange={(e) => setFormData({ ...formData, ogTitle: e.target.value })}
                    />
                  </div>

                  <div className="asm-seo-field">
                    <div className="asm-seo-label-row">
                      <label className="asm-seo-label">Social Share Image URL</label>
                      <button
                        type="button"
                        className="asm-seo-upload-btn"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                      >
                        <UploadCloud size={13} />
                        <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                      </button>
                      <input
                        type="file"
                        ref={fileInputRef}
                        style={{ display: 'none' }}
                        accept="image/*"
                        onChange={handleUploadOgImage}
                      />
                    </div>
                    <input
                      type="text"
                      className="asm-seo-input"
                      placeholder="https://thebermedia.com/images/hero-poster.webp or /uploads/..."
                      value={formData.ogImage}
                      onChange={(e) => setFormData({ ...formData, ogImage: e.target.value })}
                    />

                    {formData.ogImage && (
                      <div className="asm-seo-preview-thumb-box">
                        <img
                          src={formData.ogImage}
                          alt="Social Share Thumbnail"
                          className="asm-seo-preview-thumb"
                        />
                        <span style={{ fontSize: '0.8rem', color: '#64748b', wordBreak: 'break-all' }}>
                          {formData.ogImage}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="asm-seo-row-2" style={{ marginTop: 18 }}>
                  <div className="asm-seo-field">
                    <label className="asm-seo-label">Social Card Description (OG Description)</label>
                    <textarea
                      className="asm-seo-textarea"
                      placeholder="Short description displayed when link is shared on WhatsApp, Facebook, LinkedIn..."
                      value={formData.ogDescription}
                      onChange={(e) => setFormData({ ...formData, ogDescription: e.target.value })}
                      rows={2}
                    />
                  </div>

                  <div className="asm-seo-field">
                    <label className="asm-seo-label">Twitter Card Display Type</label>
                    <select
                      className="asm-seo-input"
                      value={formData.twitterCard}
                      onChange={(e) => setFormData({ ...formData, twitterCard: e.target.value })}
                    >
                      <option value="summary_large_image">Summary with Large Image (Recommended)</option>
                      <option value="summary">Standard Summary Card</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* 5B. Structured Data / JSON-LD Schema Generator */}
              {(() => {
                const autoSchemaObj = buildPageSchema({
                  pathname: currentPage?.path || '/',
                  seo: {
                    ...formData,
                    canonicalUrl:
                      formData.canonicalUrl || `https://thebermedia.com${currentPage?.path || '/'}`,
                  },
                  docTitle: formData.title,
                  metaDescription: formData.description,
                });
                const autoSchemaJson = JSON.stringify(autoSchemaObj, null, 2);

                let customJsonError = null;
                if (formData.schemaMode === 'custom' && formData.customSchema.trim()) {
                  try {
                    JSON.parse(formData.customSchema.trim());
                  } catch (e) {
                    customJsonError = e.message;
                  }
                }

                const handleCopySchema = () => {
                  const text = formData.schemaMode === 'custom' && formData.customSchema.trim()
                    ? formData.customSchema
                    : autoSchemaJson;
                  navigator.clipboard?.writeText(text);
                  setCopiedSchema(true);
                  setTimeout(() => setCopiedSchema(false), 1800);
                };

                const handleFormatCustomJson = () => {
                  try {
                    const parsed = JSON.parse(formData.customSchema.trim());
                    setFormData((prev) => ({
                      ...prev,
                      customSchema: JSON.stringify(parsed, null, 2),
                    }));
                    setError(null);
                  } catch (e) {
                    setError(`Cannot format invalid JSON: ${e.message}`);
                  }
                };

                return (
                  <div className="asm-seo-section-box asm-schema-box">
                    <div className="asm-schema-header">
                      <div>
                        <h3 className="asm-seo-sec-title" style={{ marginBottom: 4 }}>
                          <Code size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                          Structured Data / JSON-LD Schema
                        </h3>
                        <p className="asm-schema-sub">
                          Automatically generates valid Schema.org JSON-LD per page (Organization, WebSite, BreadcrumbList, ProfessionalService, CollectionPage, AboutPage, ContactPage, Blog, etc.).
                        </p>
                      </div>

                      <label className="asm-schema-toggle">
                        <input
                          type="checkbox"
                          checked={formData.schemaEnabled !== false}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, schemaEnabled: e.target.checked }))
                          }
                        />
                        <span className="asm-schema-toggle-track" />
                        <span className="asm-schema-toggle-label">
                          {formData.schemaEnabled !== false ? 'Enabled' : 'Disabled'}
                        </span>
                      </label>
                    </div>

                    {formData.schemaEnabled !== false && (
                      <>
                        <div className="asm-schema-controls">
                          <div className="asm-schema-mode-pills">
                            <button
                              type="button"
                              className={`asm-schema-mode-btn ${formData.schemaMode !== 'custom' ? 'is-active' : ''}`}
                              onClick={() => setFormData((prev) => ({ ...prev, schemaMode: 'auto' }))}
                            >
                              <Sparkles size={13} />
                              <span>Auto-Generate (Recommended)</span>
                            </button>
                            <button
                              type="button"
                              className={`asm-schema-mode-btn ${formData.schemaMode === 'custom' ? 'is-active' : ''}`}
                              onClick={() =>
                                setFormData((prev) => ({
                                  ...prev,
                                  schemaMode: 'custom',
                                  customSchema: prev.customSchema?.trim() ? prev.customSchema : autoSchemaJson,
                                }))
                              }
                            >
                              <FileCode size={13} />
                              <span>Custom JSON-LD Override</span>
                            </button>
                          </div>

                          <div className="asm-schema-actions">
                            {formData.schemaMode === 'custom' && (
                              <>
                                <button
                                  type="button"
                                  className="asm-schema-action-btn"
                                  onClick={handleFormatCustomJson}
                                  disabled={!formData.customSchema.trim()}
                                >
                                  Format JSON
                                </button>
                                <button
                                  type="button"
                                  className="asm-schema-action-btn"
                                  onClick={() =>
                                    setFormData((prev) => ({ ...prev, customSchema: autoSchemaJson }))
                                  }
                                >
                                  <RefreshCw size={12} />
                                  <span>Reset from Auto</span>
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              className="asm-schema-action-btn"
                              onClick={handleCopySchema}
                            >
                              {copiedSchema ? <Check size={12} color="#10b981" /> : <Copy size={12} />}
                              <span>{copiedSchema ? 'Copied!' : 'Copy JSON'}</span>
                            </button>
                          </div>
                        </div>

                        {formData.schemaMode === 'custom' ? (
                          <div className="asm-schema-editor-wrap">
                            <textarea
                              className={`asm-schema-textarea ${customJsonError ? 'is-invalid' : ''}`}
                              rows={14}
                              spellCheck={false}
                              value={formData.customSchema}
                              onChange={(e) =>
                                setFormData((prev) => ({ ...prev, customSchema: e.target.value }))
                              }
                              placeholder='{\n  "@context": "https://schema.org",\n  "@graph": [...]\n}'
                            />
                            <div className={`asm-schema-status ${customJsonError ? 'is-error' : 'is-valid'}`}>
                              {customJsonError ? (
                                <>
                                  <AlertCircle size={13} />
                                  <span>Invalid JSON: {customJsonError}</span>
                                </>
                              ) : (
                                <>
                                  <CheckCircle2 size={13} />
                                  <span>
                                    {formData.customSchema.trim()
                                      ? 'Valid JSON-LD — will override auto-generated schema when saved.'
                                      : 'Empty — auto-generated schema will be used as fallback.'}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="asm-schema-preview-wrap">
                            <div className="asm-schema-preview-bar">
                              <span>
                                Live Auto-Generated Schema Preview for <strong>{currentPage?.path || '/'}</strong>
                              </span>
                              <button
                                type="button"
                                className="asm-schema-action-btn"
                                onClick={() =>
                                  setFormData((prev) => ({
                                    ...prev,
                                    schemaMode: 'custom',
                                    customSchema: autoSchemaJson,
                                  }))
                                }
                              >
                                Customize Schema
                              </button>
                            </div>
                            <pre className="asm-schema-pre">{autoSchemaJson}</pre>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                );
              })()}

              {/* 6. Live Google Search Result Preview */}
              <div className="asm-seo-preview-card">
                <div className="asm-seo-preview-card-title">
                  <Search size={15} color="#16a1ce" />
                  <span>Live Google Search Result Preview</span>
                </div>

                <div className="asm-serp-box">
                  <div className="asm-serp-cite">
                    <img src="/images/favicon.png" alt="Favicon" className="asm-serp-favicon" />
                    <div>
                      <span className="asm-serp-site-name">BER Services</span>
                      <span className="asm-serp-url"> • {formData.canonicalUrl || `https://thebermedia.com${currentPage?.path || '/'}`}</span>
                    </div>
                  </div>

                  <h4 className="asm-serp-title">
                    {formData.title || 'Digital Solutions & Enterprise Web Engineering | BER Services'}
                  </h4>

                  <p className="asm-serp-desc">
                    {formData.description ||
                      'BER Services delivers custom digital solutions, enterprise web development, eCommerce platforms, custom software, and AI automations.'}
                  </p>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* ====================================================================
            VIEW 2: DYNAMIC XML SITEMAP MANAGER
            ==================================================================== */}
        {activeTab === 'sitemap' && (
          <div className="asm-sitemap-wrap">
            {/* Live XML Banner Card */}
            <div className="asm-sitemap-live-box">
              <div className="asm-live-box-text">
                <div className="asm-live-pulse-dot"></div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>
                    Live Auto-Generated Google XML Sitemap
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: 2 }}>
                    Crawled automatically by Googlebot, Bingbot, and SEO search spiders.
                  </div>
                </div>
                <span className="asm-live-url-tag">/sitemap.xml</span>
              </div>

              <div className="asm-live-box-actions">
                <a
                  href="/sitemap.xml"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="asm-btn-sitemap-open"
                >
                  <Eye size={14} />
                  <span>View Live XML</span>
                  <ExternalLink size={12} />
                </a>

                <button
                  type="button"
                  className="asm-btn-sitemap-copy"
                  onClick={handleCopySitemapUrl}
                >
                  {copiedUrl ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
                  <span>{copiedUrl ? 'Copied!' : 'Copy URL'}</span>
                </button>
              </div>
            </div>

            {/* Sitemap Stats Cards */}
            <div className="asm-sitemap-stats-grid">
              <div className="asm-sitemap-stat-card">
                <div className="asm-stat-icon-wrap asm-stat-icon-wrap--blue">
                  <Layers size={22} />
                </div>
                <div className="asm-stat-info">
                  <span className="asm-stat-val">{sitemapStats.totalCount || sitemapEntries.length}</span>
                  <span className="asm-stat-label">Total Sitemapped URLs</span>
                </div>
              </div>

              <div className="asm-sitemap-stat-card">
                <div className="asm-stat-icon-wrap asm-stat-icon-wrap--green">
                  <CheckCircle2 size={22} />
                </div>
                <div className="asm-stat-info">
                  <span className="asm-stat-val">{sitemapStats.includedCount}</span>
                  <span className="asm-stat-label">Indexed in Sitemap XML</span>
                </div>
              </div>

              <div className="asm-sitemap-stat-card">
                <div className="asm-stat-icon-wrap asm-stat-icon-wrap--gray">
                  <AlertCircle size={22} />
                </div>
                <div className="asm-stat-info">
                  <span className="asm-stat-val">{sitemapStats.excludedCount}</span>
                  <span className="asm-stat-label">Excluded / Noindex URLs</span>
                </div>
              </div>

              <div className="asm-sitemap-stat-card">
                <div className="asm-stat-icon-wrap asm-stat-icon-wrap--purple">
                  <Sparkles size={22} />
                </div>
                <div className="asm-stat-info">
                  <span className="asm-stat-val">Real-Time</span>
                  <span className="asm-stat-label">Sync Status</span>
                </div>
              </div>
            </div>

            {/* Toolbar: Search, Category Filter, and Add Custom URL */}
            <div className="asm-sitemap-toolbar">
              <div className="asm-sitemap-search-wrap">
                <Search size={15} className="asm-sitemap-search-icon" />
                <input
                  type="text"
                  className="asm-sitemap-search-input"
                  placeholder="Filter URLs by path or page title..."
                  value={sitemapSearch}
                  onChange={(e) => setSitemapSearch(e.target.value)}
                />
              </div>

              <div className="asm-sitemap-cat-pills">
                {SITEMAP_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    className={`asm-sitemap-cat-pill ${sitemapCategory === cat.id ? 'is-active' : ''}`}
                    onClick={() => setSitemapCategory(cat.id)}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="asm-sitemap-actions-right">
                <button
                  type="button"
                  className="asm-btn-sitemap-copy"
                  style={{ background: '#f1f5f9', color: '#1e293b', border: '1px solid #cbd5e1' }}
                  onClick={handleSyncSitemap}
                  disabled={sitemapSyncing}
                  title="Rescan all active services and blogs"
                >
                  <RefreshCw size={13} className={sitemapSyncing ? 'animate-spin' : ''} />
                  <span>{sitemapSyncing ? 'Syncing...' : 'Auto-Sync'}</span>
                </button>

                <button
                  type="button"
                  className="asm-btn-sitemap-open"
                  onClick={() => setIsCustomModalOpen(true)}
                >
                  <Plus size={15} />
                  <span>Add Custom URL</span>
                </button>
              </div>
            </div>

            {/* Sitemap URLs Table */}
            <div className="asm-sitemap-table-container">
              {sitemapLoading ? (
                <div style={{ textAlign: 'center', padding: '50px 0', color: '#64748b' }}>
                  <RefreshCw size={24} className="animate-spin" style={{ margin: '0 auto 10px' }} />
                  <p>Loading dynamic sitemap URLs...</p>
                </div>
              ) : filteredSitemapEntries.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '50px 20px', color: '#64748b' }}>
                  <SlidersHorizontal size={28} style={{ margin: '0 auto 10px', color: '#94a3b8' }} />
                  <h4 style={{ margin: '0 0 6px', color: '#1e293b' }}>No sitemap URLs matched</h4>
                  <p style={{ margin: 0, fontSize: '0.85rem' }}>
                    Try clearing the search query or switch category filter.
                  </p>
                </div>
              ) : (
                <table className="asm-sitemap-table">
                  <thead>
                    <tr>
                      <th style={{ width: '40%' }}>URL Path & Resource Title</th>
                      <th>Category</th>
                      <th>Priority</th>
                      <th>Change Frequency</th>
                      <th>Last Modified</th>
                      <th style={{ textAlign: 'center' }}>XML Status</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSitemapEntries.map((entry) => (
                      <tr key={entry._id}>
                        {/* URL and Title */}
                        <td>
                          <div className="asm-sitemap-loc-cell">
                            <span className="asm-sitemap-title">{entry.title}</span>
                            <a
                              href={entry.loc}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="asm-sitemap-link"
                              title={entry.loc}
                            >
                              <span>{entry.loc}</span>
                              <ExternalLink size={11} />
                            </a>
                          </div>
                        </td>

                        {/* Category */}
                        <td>
                          <span className={`asm-sitemap-badge asm-sitemap-badge--${entry.category || 'core'}`}>
                            {entry.category || 'core'}
                          </span>
                        </td>

                        {/* Priority Selector */}
                        <td>
                          <select
                            className="asm-sitemap-select"
                            value={Number(entry.priority).toFixed(1)}
                            onChange={(e) => handleUpdateSitemapPriority(entry, e.target.value)}
                          >
                            <option value="1.0">1.0 (Highest)</option>
                            <option value="0.9">0.9 (Very High)</option>
                            <option value="0.8">0.8 (Standard)</option>
                            <option value="0.7">0.7 (Medium)</option>
                            <option value="0.6">0.6 (Secondary)</option>
                            <option value="0.5">0.5 (Low)</option>
                            <option value="0.4">0.4 (Lowest)</option>
                          </select>
                        </td>

                        {/* Change Frequency Selector */}
                        <td>
                          <select
                            className="asm-sitemap-select"
                            value={entry.changefreq || 'weekly'}
                            onChange={(e) => handleUpdateSitemapChangefreq(entry, e.target.value)}
                          >
                            <option value="always">Always</option>
                            <option value="hourly">Hourly</option>
                            <option value="daily">Daily</option>
                            <option value="weekly">Weekly</option>
                            <option value="monthly">Monthly</option>
                            <option value="yearly">Yearly</option>
                            <option value="never">Never</option>
                          </select>
                        </td>

                        {/* Last Modified */}
                        <td style={{ color: '#64748b', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                          {entry.lastmod ? new Date(entry.lastmod).toISOString().slice(0, 10) : '—'}
                        </td>

                        {/* Toggle Included / Excluded */}
                        <td style={{ textAlign: 'center' }}>
                          <button
                            type="button"
                            className={`asm-sitemap-toggle-btn ${entry.isIncluded
                                ? 'asm-sitemap-toggle-btn--included'
                                : 'asm-sitemap-toggle-btn--excluded'
                              }`}
                            onClick={() => handleToggleSitemapIncluded(entry)}
                            title="Click to toggle inclusion in sitemap.xml"
                          >
                            {entry.isIncluded ? (
                              <>
                                <Check size={12} />
                                <span>Included</span>
                              </>
                            ) : (
                              <>
                                <X size={12} />
                                <span>Excluded</span>
                              </>
                            )}
                          </button>
                        </td>

                        {/* Actions (Delete for custom entries) */}
                        <td style={{ textAlign: 'right' }}>
                          {entry.isCustom ? (
                            <button
                              type="button"
                              className="asm-tag-remove"
                              onClick={() => handleDeleteCustomEntry(entry)}
                              title="Delete custom URL"
                              style={{ width: 28, height: 28, margin: '0 0 0 auto' }}
                            >
                              <Trash2 size={14} color="#dc2626" />
                            </button>
                          ) : (
                            <span style={{ fontSize: '0.72rem', color: '#94a3b8' }}>System</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* ====================================================================
            MODAL: ADD CUSTOM SITEMAP URL
            ==================================================================== */}
        {isCustomModalOpen && (
          <div
            className="asm-modal-backdrop"
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(15, 23, 42, 0.6)',
              backdropFilter: 'blur(4px)',
              zIndex: 1050,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20,
            }}
            onClick={() => !customSaving && setIsCustomModalOpen(false)}
          >
            <div
              className="asm-modal-box"
              style={{
                background: '#ffffff',
                borderRadius: 14,
                width: '100%',
                maxWidth: 500,
                boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
                overflow: 'hidden',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                style={{
                  padding: '16px 20px',
                  borderBottom: '1px solid #e2e8f0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: '#f8fafc',
                }}
              >
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>
                  Add Custom Sitemap URL
                </h3>
                <button
                  type="button"
                  className="asm-modal-close"
                  onClick={() => setIsCustomModalOpen(false)}
                  disabled={customSaving}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleAddCustomEntry}>
                <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div className="asm-seo-field">
                    <label className="asm-seo-label">
                      URL Relative Path <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <input
                      type="text"
                      className="asm-seo-input"
                      placeholder="e.g. /special-campaign or /whitepaper.pdf"
                      value={customForm.loc}
                      onChange={(e) => setCustomForm({ ...customForm, loc: e.target.value })}
                      required
                    />
                  </div>

                  <div className="asm-seo-field">
                    <label className="asm-seo-label">Resource Title</label>
                    <input
                      type="text"
                      className="asm-seo-input"
                      placeholder="e.g. Q4 Special Campaign Landing"
                      value={customForm.title}
                      onChange={(e) => setCustomForm({ ...customForm, title: e.target.value })}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div className="asm-seo-field">
                      <label className="asm-seo-label">Priority</label>
                      <select
                        className="asm-seo-input"
                        value={customForm.priority}
                        onChange={(e) => setCustomForm({ ...customForm, priority: parseFloat(e.target.value) })}
                      >
                        <option value="1.0">1.0 (Highest)</option>
                        <option value="0.9">0.9 (Very High)</option>
                        <option value="0.8">0.8 (Standard)</option>
                        <option value="0.7">0.7 (Medium)</option>
                        <option value="0.6">0.6 (Secondary)</option>
                        <option value="0.5">0.5 (Low)</option>
                      </select>
                    </div>

                    <div className="asm-seo-field">
                      <label className="asm-seo-label">Change Frequency</label>
                      <select
                        className="asm-seo-input"
                        value={customForm.changefreq}
                        onChange={(e) => setCustomForm({ ...customForm, changefreq: e.target.value })}
                      >
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                        <option value="monthly">Monthly</option>
                        <option value="yearly">Yearly</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    padding: '14px 20px',
                    borderTop: '1px solid #e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    gap: 10,
                    background: '#f8fafc',
                  }}
                >
                  <button
                    type="button"
                    className="asm-btn-sitemap-copy"
                    style={{ background: '#ffffff', color: '#475569', border: '1px solid #cbd5e1' }}
                    onClick={() => setIsCustomModalOpen(false)}
                    disabled={customSaving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="asm-seo-save-btn"
                    disabled={customSaving}
                  >
                    <Plus size={15} />
                    <span>{customSaving ? 'Adding...' : 'Add to Sitemap'}</span>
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

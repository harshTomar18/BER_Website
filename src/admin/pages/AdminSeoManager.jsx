import React, { useState, useEffect, useRef } from 'react';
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
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import { seoApi } from '../../api';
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
};

export default function AdminSeoManager() {
  const [selectedPageKey, setSelectedPageKey] = useState('home');
  const [formData, setFormData] = useState(INITIAL_SEO_STATE);
  const [keywordInput, setKeywordInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState(null);
  const [error, setError] = useState(null);

  const fileInputRef = useRef(null);

  // Load SEO data whenever selected page changes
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

  const showNotification = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const handlePageChange = (e) => {
    setSelectedPageKey(e.target.value);
  };

  // Add keyword tag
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

  // Handle Enter or Comma keypress in keyword input
  const handleKeywordKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAddKeyword();
    }
  };

  // Remove keyword tag
  const handleRemoveKeyword = (indexToRemove) => {
    setFormData((prev) => ({
      ...prev,
      keywords: prev.keywords.filter((_, idx) => idx !== indexToRemove),
    }));
  };

  // Move keyword forward or backward
  const handleMoveKeyword = (idx, direction) => {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= formData.keywords.length) return;

    setFormData((prev) => {
      const updated = [...prev.keywords];
      const temp = updated[idx];
      updated[idx] = updated[targetIdx];
      updated[targetIdx] = temp;
      return { ...prev, keywords: updated };
    });
  };

  // Handle Social Share OG Image Upload
  const handleImageFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);

    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await seoApi.uploadImage(fd);
      if (res?.success && res?.data?.url) {
        setFormData((prev) => ({
          ...prev,
          ogImage: res.data.url,
        }));
        showNotification('Social share graphic uploaded successfully!');
      } else {
        throw new Error(res?.message || 'Image upload failed.');
      }
    } catch (err) {
      console.error('Upload error:', err);
      setError(err.message || 'Failed to upload image.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Save All Changes to MongoDB Atlas
  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!formData.title?.trim() || !formData.description?.trim()) {
      setError('Meta Page Title and Description are required.');
      return;
    }

    setSaving(true);
    setError(null);

    const currentPage = AVAILABLE_PAGES.find((p) => p.key === selectedPageKey);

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
    };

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

  const currentPage = AVAILABLE_PAGES.find((p) => p.key === selectedPageKey);
  const titleLen = formData.title.length;
  const descLen = formData.description.length;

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
            Configure dynamic per-page Google SERP rankings, target keywords, Canonical URLs, and Social Media sharing cards (WhatsApp, Facebook, Twitter, LinkedIn).
          </p>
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

        {/* Main Configuration Card (Matching FindInjuryCare layout) */}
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
                {AVAILABLE_PAGES.map((page) => (
                  <option key={page.key} value={page.key}>
                    {page.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="asm-seo-topbar-right">
              {/* Status Selector */}
              <div className="asm-seo-status-wrap">
                <span>Status:</span>
                <select
                  className={`asm-seo-status-select ${formData.status === 'inactive' ? 'is-inactive' : ''}`}
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="active">● Active</option>
                  <option value="inactive">○ Inactive</option>
                </select>
              </div>

              {/* View Live Page */}
              <a
                href={currentPage?.path || '/'}
                target="_blank"
                rel="noreferrer"
                className="asm-seo-btn-view"
                title="View Live Page on Website"
              >
                <span>View Live Page</span>
                <ExternalLink size={14} />
              </a>

              {/* Save All Changes */}
              <button
                type="button"
                className="asm-seo-btn-save"
                onClick={handleSave}
                disabled={saving || loading}
              >
                <Save size={16} />
                <span>{saving ? 'Saving...' : 'Save All Changes'}</span>
              </button>
            </div>
          </div>

          {/* Form Body */}
          <form className="asm-seo-body" onSubmit={handleSave}>
            {/* 1. Meta Page Title */}
            <div className="asm-seo-field">
              <div className="asm-seo-field-header">
                <label className="asm-seo-label">Meta Page Title</label>
                <span
                  className={`asm-seo-counter ${
                    titleLen >= 50 && titleLen <= 70
                      ? 'is-ideal'
                      : titleLen > 70
                      ? 'is-warning'
                      : ''
                  }`}
                >
                  {titleLen} / 60-70 characters recommended
                </span>
              </div>
              <input
                type="text"
                className="asm-seo-input"
                placeholder="e.g. Digital Solutions & Web Development | BER Services"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>

            {/* 2. Meta Description */}
            <div className="asm-seo-field">
              <div className="asm-seo-field-header">
                <label className="asm-seo-label">Meta Description</label>
                <span
                  className={`asm-seo-counter ${
                    descLen >= 140 && descLen <= 165
                      ? 'is-ideal'
                      : descLen > 165
                      ? 'is-warning'
                      : ''
                  }`}
                >
                  {descLen} / 150-160 characters recommended
                </span>
              </div>
              <textarea
                className="asm-seo-textarea"
                placeholder="Brief high-converting summary of the page for search engine results..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
              />
            </div>

            {/* 3. Focus Target Keywords */}
            <div className="asm-seo-field">
              <div className="asm-seo-field-header">
                <label className="asm-seo-label">Focus Target Keywords</label>
                <span className="asm-seo-counter">
                  {formData.keywords.length} keywords • Drag or use &lt;&gt; to slide order
                </span>
              </div>

              <div className="asm-seo-keywords-card">
                {/* Chip Tag List */}
                <div className="asm-seo-chips-wrap">
                  {formData.keywords.map((kw, idx) => (
                    <span key={idx} className="asm-seo-chip">
                      <span className="asm-seo-chip-reorder">
                        <button
                          type="button"
                          className="asm-seo-chip-btn"
                          title="Move keyword left"
                          onClick={() => handleMoveKeyword(idx, -1)}
                          disabled={idx === 0}
                        >
                          &lt;
                        </button>
                        <button
                          type="button"
                          className="asm-seo-chip-btn"
                          title="Move keyword right"
                          onClick={() => handleMoveKeyword(idx, 1)}
                          disabled={idx === formData.keywords.length - 1}
                        >
                          &gt;
                        </button>
                      </span>
                      <span>{kw}</span>
                      <button
                        type="button"
                        className="asm-seo-chip-remove"
                        onClick={() => handleRemoveKeyword(idx)}
                        title="Remove tag"
                      >
                        <X size={13} />
                      </button>
                    </span>
                  ))}
                </div>

                {/* Input to add tag */}
                <input
                  type="text"
                  className="asm-seo-tag-input"
                  placeholder="Type keyword and press Enter or comma (e.g. web development agency)..."
                  value={keywordInput}
                  onChange={(e) => setKeywordInput(e.target.value)}
                  onKeyDown={handleKeywordKeyDown}
                  onBlur={handleAddKeyword}
                />
              </div>
              <span className="asm-seo-hint">
                💡 Drag tags or use &lt;&gt; buttons to slide keywords order forward &amp; backward. Press Enter or comma to add.
              </span>
            </div>

            {/* 4. Row 2: Canonical URL & Robots Indexing */}
            <div className="asm-seo-row-2">
              <div className="asm-seo-field">
                <label className="asm-seo-label">Canonical URL</label>
                <input
                  type="url"
                  className="asm-seo-input"
                  placeholder="e.g. https://thebermedia.com/"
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
                  <option value="noindex, follow">Noindex, Follow (Hide from search results)</option>
                  <option value="index, nofollow">Index, Nofollow (Index page, ignore links)</option>
                  <option value="noindex, nofollow">Noindex, Nofollow (Completely hidden)</option>
                </select>
              </div>
            </div>

            {/* 5. Social Sharing Cards Section */}
            <div className="asm-seo-section-divider">
              <h3 className="asm-seo-section-title">
                SOCIAL SHARING CARDS (WHATSAPP, FACEBOOK, TWITTER)
              </h3>

              <div className="asm-seo-row-2">
                {/* Social Card Title */}
                <div className="asm-seo-field">
                  <label className="asm-seo-label">Social Card Title (OG Title)</label>
                  <input
                    type="text"
                    className="asm-seo-input"
                    placeholder="e.g. BER Services | High-Performance Web Engineering"
                    value={formData.ogTitle}
                    onChange={(e) => setFormData({ ...formData, ogTitle: e.target.value })}
                  />
                </div>

                {/* Social Share Image URL with Upload */}
                <div className="asm-seo-field">
                  <label className="asm-seo-label">Social Share Image URL</label>
                  <div className="asm-seo-upload-wrap">
                    <input
                      type="text"
                      className="asm-seo-input"
                      placeholder="https://thebermedia.com/logo.webp or upload"
                      value={formData.ogImage}
                      onChange={(e) => setFormData({ ...formData, ogImage: e.target.value })}
                    />
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageFileChange}
                      accept="image/*"
                      style={{ display: 'none' }}
                    />
                    <button
                      type="button"
                      className="asm-seo-btn-upload"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                    >
                      <UploadCloud size={16} />
                      <span>{uploading ? 'Uploading...' : 'Upload'}</span>
                    </button>
                  </div>

                  {formData.ogImage && (
                    <div className="asm-seo-img-preview-box">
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
                {/* Social Card Description */}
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

                {/* Twitter Card Type */}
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
      </div>
    </AdminLayout>
  );
}

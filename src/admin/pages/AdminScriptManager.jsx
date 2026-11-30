import React, { useState, useEffect } from 'react';
import {
  Globe,
  Code,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Plus,
  RefreshCw,
  ExternalLink,
  Eye,
  Edit2,
  Trash2,
  Search,
  X,
  Copy,
  Check,
  SlidersHorizontal,
  Layers,
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import { scriptApi } from '../../api';
import '../styles/AdminScriptManager.css';

const PRESETS = {
  gtmHead: {
    name: 'Google Tag Manager (Head)',
    category: 'Analytics',
    placement: 'HEAD',
    code: `<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-XXXXXXX');</script>
<!-- End Google Tag Manager -->`,
  },
  gtmBody: {
    name: 'Google Tag Manager (Body Noscript)',
    category: 'Analytics',
    placement: 'BODY_START',
    code: `<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-XXXXXXX"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->`,
  },
  ga4: {
    name: 'Google Analytics 4 (gtag.js)',
    category: 'Analytics',
    placement: 'HEAD',
    code: `<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', 'G-XXXXXXXXXX');
</script>`,
  },
  metaPixel: {
    name: 'Meta Pixel Code',
    category: 'Marketing',
    placement: 'HEAD',
    code: `<!-- Meta Pixel Code -->
<script>
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '123456789012345');
fbq('track', 'PageView');
</script>
<noscript><img height="1" width="1" style="display:none"
src="https://www.facebook.com/tr?id=123456789012345&ev=PageView&noscript=1"
/></noscript>
<!-- End Meta Pixel Code -->`,
  },
};

const INITIAL_FORM_STATE = {
  name: '',
  category: 'Analytics',
  placement: 'HEAD',
  codeSnippet: '',
  targeting: 'All Pages',
  status: 'published',
  isActive: true,
  allowInAdmin: false,
};

export default function AdminScriptManager() {
  const [scripts, setScripts] = useState([]);
  const [stats, setStats] = useState({
    totalScripts: 0,
    activePublished: 0,
    stagedPreview: 0,
    headSnippets: 0,
  });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [placementFilter, setPlacementFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [notification, setNotification] = useState(null);

  // Add / Edit Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' | 'edit'
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);
  const [saving, setSaving] = useState(false);

  // Preview Snippet Modal state
  const [previewSnippet, setPreviewSnippet] = useState(null);
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  // Delete Dialog state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const showToast = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3800);
  };

  // Fetch scripts
  const fetchScripts = async () => {
    setLoading(true);
    try {
      const res = await scriptApi.getAdminScripts({
        placement: placementFilter !== 'ALL' ? placementFilter : undefined,
        status: statusFilter !== 'ALL' ? statusFilter : undefined,
        search: searchQuery || undefined,
      });

      if (res?.success && res?.data) {
        setScripts(res.data.scripts || []);
        if (res.data.stats) {
          setStats(res.data.stats);
        }
      }
    } catch (err) {
      console.error('Failed to load tracking scripts:', err);
      showToast('error', err?.message || 'Failed to load scripts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScripts();
  }, [placementFilter, statusFilter]);

  // Open Create Modal
  const handleOpenCreate = () => {
    setModalMode('create');
    setFormData(INITIAL_FORM_STATE);
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (script) => {
    setModalMode('edit');
    setFormData({ ...script });
    setIsModalOpen(true);
  };

  // Load Preset Template
  const handleApplyPreset = (presetKey) => {
    const preset = PRESETS[presetKey];
    if (!preset) return;
    setFormData((prev) => ({
      ...prev,
      name: prev.name || preset.name,
      category: preset.category,
      placement: preset.placement,
      codeSnippet: preset.code,
    }));
  };

  // Save Script (Create or Update)
  const handleSaveScript = async (e) => {
    e.preventDefault();

    if (!formData.name?.trim()) {
      showToast('error', 'Script name is required.');
      return;
    }

    if (!formData.codeSnippet?.trim()) {
      showToast('error', 'Code snippet is required.');
      return;
    }

    setSaving(true);
    try {
      if (modalMode === 'create') {
        const res = await scriptApi.createScript(formData);
        if (res?.success) {
          showToast('success', 'Tracking script created and deployed successfully!');
          setIsModalOpen(false);
          fetchScripts();
        } else {
          throw new Error(res?.message || 'Failed to create script.');
        }
      } else {
        const res = await scriptApi.updateScript(formData._id, formData);
        if (res?.success) {
          showToast('success', 'Tracking script updated successfully!');
          setIsModalOpen(false);
          fetchScripts();
        } else {
          throw new Error(res?.message || 'Failed to update script.');
        }
      }
    } catch (err) {
      console.error('Save script error:', err);
      showToast('error', err?.message || 'Failed to save script.');
    } finally {
      setSaving(false);
    }
  };

  // Toggle Active State
  const handleToggleActive = async (script) => {
    try {
      const res = await scriptApi.toggleScript(script._id);
      if (res?.success) {
        setScripts((prev) =>
          prev.map((s) => (s._id === script._id ? { ...s, isActive: !s.isActive } : s))
        );
        setStats((prev) => ({
          ...prev,
          activePublished: !script.isActive
            ? prev.activePublished + 1
            : prev.activePublished - 1,
        }));
        showToast('success', `Script "${script.name}" is now ${!script.isActive ? 'Active' : 'Inactive'}.`);
      }
    } catch (err) {
      showToast('error', 'Failed to toggle script status.');
    }
  };

  // Delete Script Confirmation
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await scriptApi.deleteScript(deleteTarget._id);
      if (res?.success) {
        showToast('success', `Script "${deleteTarget.name}" deleted.`);
        setDeleteTarget(null);
        setScripts((prev) => prev.filter((s) => s._id !== deleteTarget._id));
        setStats((prev) => ({
          ...prev,
          totalScripts: prev.totalScripts - 1,
          activePublished: deleteTarget.isActive ? prev.activePublished - 1 : prev.activePublished,
        }));
      }
    } catch (err) {
      showToast('error', err?.message || 'Delete operation failed.');
    } finally {
      setDeleting(false);
    }
  };

  // Copy Preview Code
  const handleCopyCode = () => {
    if (!previewSnippet) return;
    navigator.clipboard.writeText(previewSnippet.codeSnippet);
    setCopiedSnippet(true);
    setTimeout(() => setCopiedSnippet(false), 2200);
  };

  // Local search filter
  const displayedScripts = scripts.filter((s) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      s.name?.toLowerCase().includes(q) ||
      s.category?.toLowerCase().includes(q) ||
      (Array.isArray(s.detectedTagIds) && s.detectedTagIds.some((id) => id.toLowerCase().includes(q))) ||
      s.codeSnippet?.toLowerCase().includes(q)
    );
  });

  return (
    <AdminLayout activeTab="seo">
      <div className="ascm-container">
        {/* Header Toolbar */}
        <div className="ascm-header-row">
          <h2 className="ascm-title">Third-Party Tracking & Custom Script Manager</h2>

          <div className="ascm-header-actions">
            <button
              type="button"
              className="ascm-btn-refresh"
              onClick={fetchScripts}
              disabled={loading}
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              <span>Refresh</span>
            </button>

            <button type="button" className="ascm-btn-primary" onClick={handleOpenCreate}>
              <Plus size={16} />
              <span>+ Add New Script</span>
            </button>
          </div>
        </div>

        {/* Security Isolation Alert Box */}
        <div className="ascm-security-banner">
          <div className="ascm-security-text-row">
            <ShieldCheck size={20} className="ascm-security-icon" />
            <p className="ascm-security-msg">
              <strong>Portal Security Isolation:</strong> Tracking tags run on visitor pages (e.g. /, /about-us, /services-we-provide). To verify or test tags via Google Tag Assistant or Meta Pixel Helper, visit the public site or check "Allow Execution inside Admin" in the script settings.
            </p>
          </div>

          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="ascm-btn-test-site"
          >
            <ExternalLink size={14} />
            <span>Open Public Site to Test</span>
          </a>
        </div>

        {/* Toast Alert */}
        {notification && (
          <div
            style={{
              padding: '12px 18px',
              borderRadius: 8,
              marginBottom: 20,
              fontSize: '0.88rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: notification.type === 'success' ? '#f0fdf4' : '#fef2f2',
              color: notification.type === 'success' ? '#166534' : '#991b1b',
              border: `1px solid ${notification.type === 'success' ? '#bbf7d0' : '#fecaca'}`,
            }}
          >
            {notification.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>{notification.message}</span>
          </div>
        )}

        {/* 4 Metric Cards */}
        <div className="ascm-stats-grid">
          <div className="ascm-stat-card">
            <div className="ascm-stat-icon-wrap ascm-stat-icon-wrap--blue">
              <Code size={20} />
            </div>
            <div>
              <div className="ascm-stat-num">{stats.totalScripts || scripts.length}</div>
              <div className="ascm-stat-label">Total Scripts</div>
            </div>
          </div>

          <div className="ascm-stat-card">
            <div className="ascm-stat-icon-wrap ascm-stat-icon-wrap--green">
              <CheckCircle2 size={20} />
            </div>
            <div>
              <div className="ascm-stat-num">{stats.activePublished}</div>
              <div className="ascm-stat-label">Active & Published</div>
            </div>
          </div>

          <div className="ascm-stat-card">
            <div className="ascm-stat-icon-wrap ascm-stat-icon-wrap--amber">
              <Layers size={20} />
            </div>
            <div>
              <div className="ascm-stat-num">{stats.stagedPreview || 0}</div>
              <div className="ascm-stat-label">Staged / Preview</div>
            </div>
          </div>

          <div className="ascm-stat-card">
            <div className="ascm-stat-icon-wrap ascm-stat-icon-wrap--purple">
              <Globe size={20} />
            </div>
            <div>
              <div className="ascm-stat-num">{stats.headSnippets}</div>
              <div className="ascm-stat-label">&lt;HEAD&gt; Snippets</div>
            </div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="ascm-filter-bar">
          <div className="ascm-search-wrap">
            <Search size={16} className="ascm-search-icon" />
            <input
              type="text"
              className="ascm-search-input"
              placeholder="Search by name, GTM ID, or note..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                style={{
                  position: 'absolute',
                  right: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#94a3b8',
                  cursor: 'pointer',
                }}
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="ascm-dropdown-group">
            <select
              className="ascm-select"
              value={placementFilter}
              onChange={(e) => setPlacementFilter(e.target.value)}
            >
              <option value="ALL">All Placements</option>
              <option value="HEAD">&lt;HEAD&gt;</option>
              <option value="BODY_START">&lt;BODY_START&gt;</option>
              <option value="BODY_END">&lt;BODY_END&gt;</option>
            </select>

            <select
              className="ascm-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="staged">Staged</option>
            </select>
          </div>
        </div>

        {/* Scripts Table */}
        <div className="ascm-table-wrap">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
              <RefreshCw size={26} className="animate-spin" style={{ margin: '0 auto 10px' }} />
              <p>Loading tracking scripts and GTM containers...</p>
            </div>
          ) : displayedScripts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b' }}>
              <SlidersHorizontal size={28} style={{ margin: '0 auto 12px', color: '#94a3b8' }} />
              <h3 style={{ margin: '0 0 6px', color: '#0f172a' }}>No tracking scripts found</h3>
              <p style={{ margin: '0 0 16px', fontSize: '0.85rem' }}>
                {searchQuery
                  ? `No scripts matched "${searchQuery}".`
                  : 'Get started by adding your Google Tag Manager or tracking pixel.'}
              </p>
              <button type="button" className="ascm-btn-primary" onClick={handleOpenCreate}>
                <Plus size={16} />
                <span>+ Add New Script</span>
              </button>
            </div>
          ) : (
            <table className="ascm-table">
              <thead>
                <tr>
                  <th style={{ width: '13%' }}>STATUS</th>
                  <th style={{ width: '28%' }}>SCRIPT NAME</th>
                  <th style={{ width: '14%' }}>PLACEMENT</th>
                  <th style={{ width: '18%' }}>DETECTED TAG IDS</th>
                  <th style={{ width: '12%' }}>TARGETING</th>
                  <th style={{ width: '8%', textAlign: 'center' }}>ACTIVE</th>
                  <th style={{ width: '7%', textAlign: 'right' }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {displayedScripts.map((script) => (
                  <tr key={script._id}>
                    {/* Status */}
                    <td>
                      <span className={`ascm-badge-status ascm-badge-status--${script.status || 'published'}`}>
                        {script.status || 'published'}
                      </span>
                    </td>

                    {/* Script Name & Category */}
                    <td>
                      <div className="ascm-script-name">{script.name}</div>
                      <div className="ascm-script-cat">{script.category || 'Analytics'}</div>
                    </td>

                    {/* Placement */}
                    <td>
                      <span className="ascm-badge-placement">{script.placement || 'HEAD'}</span>
                    </td>

                    {/* Detected Tag IDs */}
                    <td>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {Array.isArray(script.detectedTagIds) && script.detectedTagIds.length > 0 ? (
                          script.detectedTagIds.map((id, idx) => (
                            <span
                              key={idx}
                              className={`ascm-tag-id-pill ${
                                id === 'Custom Snippet' ? 'ascm-tag-id-pill--custom' : ''
                              }`}
                            >
                              {id}
                            </span>
                          ))
                        ) : (
                          <span className="ascm-tag-id-pill ascm-tag-id-pill--custom">
                            Custom Snippet
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Targeting */}
                    <td style={{ color: '#475569', fontSize: '0.84rem' }}>
                      {script.targeting || 'All Pages'}
                    </td>

                    {/* Active Toggle Switch */}
                    <td style={{ textAlign: 'center' }}>
                      <label className="ascm-switch">
                        <input
                          type="checkbox"
                          checked={script.isActive}
                          onChange={() => handleToggleActive(script)}
                        />
                        <span className="ascm-slider"></span>
                      </label>
                    </td>

                    {/* Action Buttons */}
                    <td style={{ textAlign: 'right' }}>
                      <div className="ascm-actions-row" style={{ justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          className="ascm-action-btn"
                          onClick={() => setPreviewSnippet(script)}
                          title="View Code Snippet"
                        >
                          <Eye size={15} />
                        </button>

                        <button
                          type="button"
                          className="ascm-action-btn"
                          onClick={() => handleOpenEdit(script)}
                          title="Edit Script"
                        >
                          <Edit2 size={15} />
                        </button>

                        <button
                          type="button"
                          className="ascm-action-btn ascm-action-btn--delete"
                          onClick={() => setDeleteTarget(script)}
                          title="Delete Script"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* ==================================================================
            MODAL: ADD / EDIT TRACKING SCRIPT (Exact match to media_1796029693565)
            ================================================================== */}
        {isModalOpen && (
          <div className="ascm-modal-backdrop" onClick={() => !saving && setIsModalOpen(false)}>
            <div className="ascm-modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="ascm-modal-header">
                <div>
                  <h3 className="ascm-modal-title">
                    {modalMode === 'create' ? 'Add New Tracking Script' : 'Edit Tracking Script'}
                  </h3>
                  <p className="ascm-modal-subtitle">
                    Configure script placement, category, and targeting rules.
                  </p>
                </div>

                <button
                  type="button"
                  className="ascm-modal-close-btn"
                  onClick={() => setIsModalOpen(false)}
                  disabled={saving}
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSaveScript}>
                <div className="ascm-modal-body">
                  {/* Script Name & Category */}
                  <div className="ascm-grid-2">
                    <div className="ascm-field-group">
                      <div className="ascm-label-row">
                        <span className="ascm-label">
                          Script Name <span style={{ color: '#ef4444' }}>*</span>
                        </span>
                        <span className="ascm-sublabel">Descriptive label</span>
                      </div>
                      <input
                        type="text"
                        className="ascm-input"
                        placeholder="e.g. Google Tag Manager Container"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                      />
                    </div>

                    <div className="ascm-field-group">
                      <div className="ascm-label-row">
                        <span className="ascm-label">Category</span>
                        <span className="ascm-sublabel">Consent tag</span>
                      </div>
                      <select
                        className="ascm-input"
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      >
                        <option value="Analytics">Analytics</option>
                        <option value="Marketing">Marketing</option>
                        <option value="Heatmap">Heatmap</option>
                        <option value="Essential">Essential</option>
                        <option value="Custom">Custom</option>
                      </select>
                    </div>
                  </div>

                  {/* Placement Location (3 Cards) */}
                  <div className="ascm-field-group">
                    <div className="ascm-label-row">
                      <span className="ascm-label">
                        Placement Location <span style={{ color: '#ef4444' }}>*</span>
                      </span>
                      <span className="ascm-sublabel">Where the snippet is injected</span>
                    </div>

                    <div className="ascm-placement-cards-grid">
                      {/* HEAD */}
                      <div
                        className={`ascm-placement-card ${
                          formData.placement === 'HEAD' ? 'is-selected' : ''
                        }`}
                        onClick={() => setFormData({ ...formData, placement: 'HEAD' })}
                      >
                        <div className="ascm-placement-card-header">
                          <span className="ascm-placement-name">&lt;HEAD&gt;</span>
                          <div className="ascm-radio-dot">
                            {formData.placement === 'HEAD' && (
                              <div className="ascm-radio-dot-inner"></div>
                            )}
                          </div>
                        </div>
                        <p className="ascm-placement-desc">
                          Primary GTM container, GA4, Meta Pixel, canonical & meta verification tags.
                        </p>
                      </div>

                      {/* BODY_START */}
                      <div
                        className={`ascm-placement-card ${
                          formData.placement === 'BODY_START' ? 'is-selected' : ''
                        }`}
                        onClick={() => setFormData({ ...formData, placement: 'BODY_START' })}
                      >
                        <div className="ascm-placement-card-header">
                          <span className="ascm-placement-name">&lt;BODY_START&gt;</span>
                          <div className="ascm-radio-dot">
                            {formData.placement === 'BODY_START' && (
                              <div className="ascm-radio-dot-inner"></div>
                            )}
                          </div>
                        </div>
                        <p className="ascm-placement-desc">
                          Immediately after opening &lt;body&gt;. Recommended for GTM &lt;noscript&gt; iframe fallback.
                        </p>
                      </div>

                      {/* BODY_END */}
                      <div
                        className={`ascm-placement-card ${
                          formData.placement === 'BODY_END' ? 'is-selected' : ''
                        }`}
                        onClick={() => setFormData({ ...formData, placement: 'BODY_END' })}
                      >
                        <div className="ascm-placement-card-header">
                          <span className="ascm-placement-name">&lt;BODY_END&gt;</span>
                          <div className="ascm-radio-dot">
                            {formData.placement === 'BODY_END' && (
                              <div className="ascm-radio-dot-inner"></div>
                            )}
                          </div>
                        </div>
                        <p className="ascm-placement-desc">
                          Before closing &lt;/body&gt;. Ideal for non-blocking conversion trackers or chat widgets.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Preset Templates */}
                  <div className="ascm-field-group">
                    <div className="ascm-label-row">
                      <span className="ascm-label">Preset Templates</span>
                      <span className="ascm-sublabel">Click to load standard approved snippets</span>
                    </div>

                    <div className="ascm-preset-row">
                      <button
                        type="button"
                        className="ascm-preset-btn"
                        onClick={() => handleApplyPreset('gtmHead')}
                      >
                        + Google Tag Manager (Head)
                      </button>

                      <button
                        type="button"
                        className="ascm-preset-btn"
                        onClick={() => handleApplyPreset('gtmBody')}
                      >
                        + Google Tag Manager (Body Noscript)
                      </button>

                      <button
                        type="button"
                        className="ascm-preset-btn"
                        onClick={() => handleApplyPreset('ga4')}
                      >
                        + Google Analytics 4 (gtag.js)
                      </button>

                      <button
                        type="button"
                        className="ascm-preset-btn"
                        onClick={() => handleApplyPreset('metaPixel')}
                      >
                        + Meta Pixel Code
                      </button>
                    </div>
                  </div>

                  {/* Code Snippet */}
                  <div className="ascm-field-group">
                    <div className="ascm-label-row">
                      <span className="ascm-label">
                        Code Snippet (HTML / &lt;script&gt; / &lt;noscript&gt;){' '}
                        <span style={{ color: '#ef4444' }}>*</span>
                      </span>
                      <span className="ascm-sublabel">
                        {(formData.codeSnippet || '').length} characters
                      </span>
                    </div>

                    <textarea
                      className="ascm-code-editor"
                      placeholder="<!-- Paste your tracking script or Google Tag Manager code here -->"
                      value={formData.codeSnippet}
                      onChange={(e) => setFormData({ ...formData, codeSnippet: e.target.value })}
                      required
                    />
                  </div>

                  {/* Targeting & Security Isolation */}
                  <div style={{ display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={formData.isActive}
                        onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                      />
                      <span>Active & Deployed</span>
                    </label>

                    <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={formData.allowInAdmin}
                        onChange={(e) => setFormData({ ...formData, allowInAdmin: e.target.checked })}
                      />
                      <span style={{ color: '#64748b' }}>Allow execution inside Admin (Testing only)</span>
                    </label>
                  </div>
                </div>

                <div className="ascm-modal-footer">
                  <button
                    type="button"
                    className="ascm-btn-cancel"
                    onClick={() => setIsModalOpen(false)}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button type="submit" className="ascm-btn-primary" disabled={saving}>
                    {saving ? 'Saving...' : modalMode === 'create' ? 'Create Script' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ==================================================================
            MODAL: VIEW CODE SNIPPET
            ================================================================== */}
        {previewSnippet && (
          <div className="ascm-modal-backdrop" onClick={() => setPreviewSnippet(null)}>
            <div className="ascm-modal-card" onClick={(e) => e.stopPropagation()}>
              <div className="ascm-modal-header">
                <div>
                  <h3 className="ascm-modal-title">{previewSnippet.name}</h3>
                  <p className="ascm-modal-subtitle">
                    Placement: <strong>{previewSnippet.placement}</strong> • Detected IDs: {previewSnippet.detectedTagIds?.join(', ') || 'Custom'}
                  </p>
                </div>

                <button
                  type="button"
                  className="ascm-modal-close-btn"
                  onClick={() => setPreviewSnippet(null)}
                >
                  <X size={18} />
                </button>
              </div>

              <div className="ascm-modal-body">
                <textarea
                  className="ascm-code-editor"
                  readOnly
                  value={previewSnippet.codeSnippet}
                  style={{ minHeight: 240 }}
                />
              </div>

              <div className="ascm-modal-footer">
                <button
                  type="button"
                  className="ascm-btn-cancel"
                  onClick={handleCopyCode}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  {copiedSnippet ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
                  <span>{copiedSnippet ? 'Copied to Clipboard!' : 'Copy Snippet'}</span>
                </button>

                <button
                  type="button"
                  className="ascm-btn-primary"
                  onClick={() => setPreviewSnippet(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================
            MODAL: DELETE CONFIRMATION
            ================================================================== */}
        {deleteTarget && (
          <div className="ascm-modal-backdrop" onClick={() => !deleting && setDeleteTarget(null)}>
            <div
              className="ascm-modal-card"
              style={{ maxWidth: 450, textAlign: 'center', padding: '24px' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  background: '#fee2e2',
                  color: '#dc2626',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 16px',
                }}
              >
                <Trash2 size={24} />
              </div>

              <h3 style={{ margin: '0 0 8px', fontSize: '1.2rem', color: '#0f172a' }}>
                Delete Tracking Script?
              </h3>
              <p style={{ margin: '0 0 24px', fontSize: '0.88rem', color: '#64748b' }}>
                Are you sure you want to delete <strong>"{deleteTarget.name}"</strong>? This script will immediately stop firing on all visitor pages.
              </p>

              <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                <button
                  type="button"
                  className="ascm-btn-cancel"
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleting}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="ascm-btn-primary"
                  style={{ background: '#dc2626' }}
                  onClick={handleConfirmDelete}
                  disabled={deleting}
                >
                  {deleting ? 'Deleting...' : 'Yes, Delete Script'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Plus,
  Search,
  X,
  ExternalLink,
  Edit2,
  Trash2,
  Upload,
  CheckCircle2,
  AlertCircle,
  Eye,
  RefreshCw,
  SlidersHorizontal,
  Link2,
  Image as ImageIcon,
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import { portfolioApi } from '../../api';
import '../styles/AdminPortfolioManager.css';

const CATEGORIES = [
  { id: 'all', label: 'All Projects' },
  { id: 'web', label: 'Websites & Portals' },
  { id: 'software', label: 'B2B Enterprise Software' },
  { id: 'ecommerce', label: 'eCommerce Stores' },
  { id: 'mobile', label: 'Mobile Applications' },
  { id: 'ai', label: 'AI & Automation' },
  { id: 'marketing', label: 'Digital Marketing & SEO' },
];

const INITIAL_PROJECT_STATE = {
  title: '',
  client: '',
  category: 'web',
  categoryLabel: 'Websites & Portals',
  image: '',
  liveUrl: '',
  tagline: '',
  industry: '',
  featured: false,
  order: 0,
  isActive: true,
};

export default function AdminPortfolioManager() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [notification, setNotification] = useState(null);

  // Edit / Create Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create' | 'edit'
  const [currentProject, setCurrentProject] = useState(INITIAL_PROJECT_STATE);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Delete Dialog state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fileInputRef = useRef(null);

  // Show auto-dismiss toast
  const showToast = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3800);
  };

  // Fetch projects from backend API
  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await portfolioApi.getAdminPortfolio({
        category: selectedCategory !== 'all' ? selectedCategory : undefined,
        search: searchQuery || undefined,
      });
      if (res?.success && Array.isArray(res?.data?.projects)) {
        setProjects(res.data.projects);
      }
    } catch (err) {
      console.error('Failed to fetch portfolio projects:', err);
      showToast('error', err?.message || 'Failed to load projects.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [selectedCategory]);

  // Open Create Modal
  const handleOpenCreate = () => {
    setModalMode('create');
    setCurrentProject({
      ...INITIAL_PROJECT_STATE,
      order: projects.length + 1,
    });
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (project) => {
    setModalMode('edit');
    setCurrentProject({ ...project });
    setIsModalOpen(true);
  };

  // Category change in modal: auto update label
  const handleCategorySelect = (e) => {
    const catId = e.target.value;
    const matched = CATEGORIES.find((c) => c.id === catId);
    setCurrentProject((prev) => ({
      ...prev,
      category: catId,
      categoryLabel: matched ? matched.label : 'Websites & Portals',
    }));
  };

  // Handle Cover Image Upload
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.match(/^image\/(jpeg|jpg|png|webp|gif|svg\+xml)/)) {
      showToast('error', 'Please choose a valid JPG, PNG, WebP or SVG image file.');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      showToast('error', 'Image size must be less than 10MB.');
      return;
    }

    const formData = new FormData();
    formData.append('image', file);

    setUploading(true);
    try {
      const res = await portfolioApi.uploadCoverImage(formData);
      if (res?.success && res?.data?.url) {
        setCurrentProject((prev) => ({
          ...prev,
          image: res.data.url,
        }));
        showToast('success', 'Cover image uploaded successfully!');
      } else {
        throw new Error(res?.message || 'Upload failed.');
      }
    } catch (err) {
      console.error('Image upload failed:', err);
      showToast('error', err?.message || 'Failed to upload cover image.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Save (Create or Update)
  const handleSaveProject = async (e) => {
    e.preventDefault();

    if (!currentProject.title?.trim()) {
      showToast('error', 'Project heading/title is required.');
      return;
    }
    if (!currentProject.image?.trim()) {
      showToast('error', 'Project cover image is required.');
      return;
    }

    setSaving(true);
    try {
      if (modalMode === 'create') {
        const res = await portfolioApi.createPortfolio(currentProject);
        if (res?.success) {
          showToast('success', 'New project added to portfolio!');
          setIsModalOpen(false);
          fetchProjects();
        } else {
          throw new Error(res?.message || 'Failed to create project.');
        }
      } else {
        const res = await portfolioApi.updatePortfolio(currentProject._id, currentProject);
        if (res?.success) {
          showToast('success', 'Project updated successfully!');
          setIsModalOpen(false);
          fetchProjects();
        } else {
          throw new Error(res?.message || 'Failed to update project.');
        }
      }
    } catch (err) {
      console.error('Failed to save project:', err);
      showToast('error', err?.message || 'Failed to save project.');
    } finally {
      setSaving(false);
    }
  };

  // Toggle Project Active State
  const handleToggleActive = async (project) => {
    try {
      const res = await portfolioApi.updatePortfolio(project._id, {
        isActive: !project.isActive,
      });
      if (res?.success) {
        setProjects((prev) =>
          prev.map((p) => (p._id === project._id ? { ...p, isActive: !p.isActive } : p))
        );
        showToast('success', `Project marked ${!project.isActive ? 'Active' : 'Hidden'}.`);
      }
    } catch (err) {
      showToast('error', 'Failed to toggle status.');
    }
  };

  // Delete Project Confirmation
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await portfolioApi.deletePortfolio(deleteTarget._id);
      if (res?.success) {
        showToast('success', 'Project removed from portfolio.');
        setDeleteTarget(null);
        setProjects((prev) => prev.filter((p) => p._id !== deleteTarget._id));
      } else {
        throw new Error(res?.message || 'Failed to delete project.');
      }
    } catch (err) {
      showToast('error', err?.message || 'Delete operation failed.');
    } finally {
      setDeleting(false);
    }
  };

  // Filtered projects locally for search query
  const displayedProjects = projects.filter((p) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase().trim();
    return (
      p.title?.toLowerCase().includes(q) ||
      p.client?.toLowerCase().includes(q) ||
      p.industry?.toLowerCase().includes(q) ||
      p.categoryLabel?.toLowerCase().includes(q)
    );
  });

  return (
    <AdminLayout activeTab="portfolio">
      <div className="apm-portfolio-container">
        {/* Top Header Bar */}
        <div className="apm-header-bar">
          <div className="apm-header-title-box">
            <div className="apm-header-icon-wrap">
              <Briefcase size={22} />
            </div>
            <div>
              <h2 className="apm-header-title">Portfolio & Showcase Manager</h2>
              <p className="apm-header-subtitle">
                Manage project cover images, headings, live links, categories, and client showcase cards.
              </p>
            </div>
          </div>

          <div className="apm-header-actions">
            <a
              href="/portfolio"
              target="_blank"
              rel="noopener noreferrer"
              className="apm-btn-secondary"
            >
              <Eye size={15} />
              <span>View Live Portfolio</span>
              <ExternalLink size={13} />
            </a>

            <button type="button" className="apm-btn-primary" onClick={handleOpenCreate}>
              <Plus size={16} />
              <span>Add New Project</span>
            </button>
          </div>
        </div>

        {/* Toast Notification */}
        {notification && (
          <div className={`apm-toast apm-toast--${notification.type}`}>
            {notification.type === 'success' ? (
              <CheckCircle2 size={18} />
            ) : (
              <AlertCircle size={18} />
            )}
            <span>{notification.message}</span>
          </div>
        )}

        {/* Filter & Search Bar */}
        <div className="apm-filter-row">
          <div className="apm-search-wrap">
            <Search size={16} className="apm-search-icon" />
            <input
              type="text"
              className="apm-search-input"
              placeholder="Search projects by title, client, or industry..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="apm-search-clear"
                onClick={() => setSearchQuery('')}
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="apm-category-pills">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`apm-cat-pill ${selectedCategory === cat.id ? 'is-active' : ''}`}
                onClick={() => setSelectedCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Projects Cards Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
            <RefreshCw size={28} className="animate-spin" style={{ margin: '0 auto 12px' }} />
            <p>Loading portfolio showcase projects...</p>
          </div>
        ) : displayedProjects.length === 0 ? (
          <div className="apm-empty-state">
            <div className="apm-empty-icon">
              <SlidersHorizontal size={28} />
            </div>
            <h3 className="apm-empty-title">No projects found</h3>
            <p className="apm-empty-desc">
              {searchQuery
                ? `No projects matched "${searchQuery}". Try another keyword or clear filter.`
                : 'No projects added in this category yet. Click below to add your first project.'}
            </p>
            <button type="button" className="apm-btn-primary" onClick={handleOpenCreate}>
              <Plus size={16} />
              <span>Create Project</span>
            </button>
          </div>
        ) : (
          <div className="apm-projects-grid">
            {displayedProjects.map((project) => (
              <div key={project._id} className="apm-project-card">
                {/* Media Cover Image */}
                <div className="apm-card-media">
                  <img
                    src={project.image || '/images/hero-poster.webp'}
                    alt={project.title}
                    className="apm-card-img"
                    loading="lazy"
                  />
                  <div className="apm-card-badges">
                    <span className="apm-badge-cat">{project.categoryLabel || project.category}</span>
                    <button
                      type="button"
                      onClick={() => handleToggleActive(project)}
                      className={`apm-badge-status ${
                        project.isActive
                          ? 'apm-badge-status--active'
                          : 'apm-badge-status--inactive'
                      }`}
                      style={{ cursor: 'pointer', border: 'none' }}
                      title="Click to toggle visibility"
                    >
                      {project.isActive ? 'Active' : 'Hidden'}
                    </button>
                  </div>
                </div>

                {/* Card Body */}
                <div className="apm-card-body">
                  <div className="apm-card-meta">
                    <span className="apm-card-client">{project.client}</span>
                    <span className="apm-card-order">Order #{project.order || 0}</span>
                  </div>

                  <h3 className="apm-card-title">{project.title}</h3>

                  {project.tagline && (
                    <p className="apm-card-tagline">{project.tagline}</p>
                  )}

                  {/* Link & Action Toolbar */}
                  <div className="apm-card-link-box">
                    {project.liveUrl ? (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="apm-live-link"
                        title={project.liveUrl}
                      >
                        <Link2 size={13} />
                        <span>{project.liveUrl.replace(/^https?:\/\//, '')}</span>
                        <ExternalLink size={12} />
                      </a>
                    ) : (
                      <span className="apm-no-link">No link set</span>
                    )}

                    <div className="apm-card-actions">
                      <button
                        type="button"
                        className="apm-btn-icon"
                        onClick={() => handleOpenEdit(project)}
                        title="Edit Project"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        type="button"
                        className="apm-btn-icon apm-btn-icon--delete"
                        onClick={() => setDeleteTarget(project)}
                        title="Delete Project"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create / Edit Project Modal */}
        {isModalOpen && (
          <div className="apm-modal-backdrop" onClick={() => !saving && setIsModalOpen(false)}>
            <div className="apm-modal-box" onClick={(e) => e.stopPropagation()}>
              <div className="apm-modal-header">
                <h3 className="apm-modal-title">
                  {modalMode === 'create' ? 'Add New Portfolio Project' : 'Edit Portfolio Project'}
                </h3>
                <button
                  type="button"
                  className="apm-modal-close"
                  onClick={() => setIsModalOpen(false)}
                  disabled={saving}
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSaveProject}>
                <div className="apm-modal-body">
                  {/* 1. Cover Image Section */}
                  <div className="apm-field-group">
                    <label className="apm-field-label">
                      <span>Cover Image <span className="apm-field-req">*</span></span>
                      {uploading && <span style={{ color: '#1385ac', fontSize: '0.8rem' }}>Uploading...</span>}
                    </label>

                    <div className="apm-upload-box">
                      {currentProject.image ? (
                        <div className="apm-preview-wrapper">
                          <img
                            src={currentProject.image}
                            alt="Cover Preview"
                            className="apm-preview-img"
                          />
                        </div>
                      ) : (
                        <div
                          style={{
                            padding: '30px 10px',
                            textAlign: 'center',
                            color: '#94a3b8',
                          }}
                        >
                          <ImageIcon size={36} style={{ margin: '0 auto 8px' }} />
                          <p style={{ margin: 0, fontSize: '0.85rem' }}>No cover image selected</p>
                        </div>
                      )}

                      <div className="apm-upload-actions-bar">
                        <input
                          type="file"
                          ref={fileInputRef}
                          style={{ display: 'none' }}
                          accept="image/*"
                          onChange={handleFileUpload}
                        />
                        <button
                          type="button"
                          className="apm-btn-upload"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={uploading}
                        >
                          <Upload size={14} />
                          <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                        </button>
                        <span style={{ fontSize: '0.8rem', color: '#64748b' }}>or enter image URL below:</span>
                      </div>

                      <input
                        type="text"
                        className="apm-input"
                        placeholder="https://images.unsplash.com/... or /images/..."
                        value={currentProject.image}
                        onChange={(e) =>
                          setCurrentProject({ ...currentProject, image: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  {/* 2. Project Heading / Title */}
                  <div className="apm-field-group">
                    <label className="apm-field-label">
                      <span>Project Heading / Title <span className="apm-field-req">*</span></span>
                      <span style={{ color: '#94a3b8', fontSize: '0.78rem' }}>
                        {currentProject.title.length} chars
                      </span>
                    </label>
                    <input
                      type="text"
                      className="apm-input"
                      placeholder="e.g. Nexus Enterprise Cloud ERP & Operational Suite"
                      value={currentProject.title}
                      onChange={(e) =>
                        setCurrentProject({ ...currentProject, title: e.target.value })
                      }
                      required
                    />
                  </div>

                  {/* 3. Project Link / Live URL */}
                  <div className="apm-field-group">
                    <label className="apm-field-label">
                      <span>Project Link / Live URL</span>
                      {currentProject.liveUrl && (
                        <a
                          href={currentProject.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: '#1385ac', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: 3 }}
                        >
                          <span>Test Link</span>
                          <ExternalLink size={11} />
                        </a>
                      )}
                    </label>
                    <input
                      type="url"
                      className="apm-input"
                      placeholder="https://example.com or /case-study-path"
                      value={currentProject.liveUrl}
                      onChange={(e) =>
                        setCurrentProject({ ...currentProject, liveUrl: e.target.value })
                      }
                    />
                  </div>

                  {/* 4. Client Brand & Category */}
                  <div className="apm-grid-2">
                    <div className="apm-field-group">
                      <label className="apm-field-label">Client / Brand Name</label>
                      <input
                        type="text"
                        className="apm-input"
                        placeholder="e.g. Nexus Logistics Global"
                        value={currentProject.client}
                        onChange={(e) =>
                          setCurrentProject({ ...currentProject, client: e.target.value })
                        }
                      />
                    </div>

                    <div className="apm-field-group">
                      <label className="apm-field-label">Showcase Category</label>
                      <select
                        className="apm-select"
                        value={currentProject.category}
                        onChange={handleCategorySelect}
                      >
                        {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* 5. Industry & Tagline */}
                  <div className="apm-grid-2">
                    <div className="apm-field-group">
                      <label className="apm-field-label">Industry</label>
                      <input
                        type="text"
                        className="apm-input"
                        placeholder="e.g. Freight & Supply Chain Logistics"
                        value={currentProject.industry}
                        onChange={(e) =>
                          setCurrentProject({ ...currentProject, industry: e.target.value })
                        }
                      />
                    </div>

                    <div className="apm-field-group">
                      <label className="apm-field-label">Display Order</label>
                      <input
                        type="number"
                        className="apm-input"
                        placeholder="e.g. 1, 2, 3..."
                        value={currentProject.order}
                        onChange={(e) =>
                          setCurrentProject({
                            ...currentProject,
                            order: parseInt(e.target.value, 10) || 0,
                          })
                        }
                      />
                    </div>
                  </div>

                  {/* Tagline */}
                  <div className="apm-field-group">
                    <label className="apm-field-label">Tagline / Short Summary</label>
                    <textarea
                      className="apm-textarea"
                      rows={2}
                      placeholder="Short commercial impact or architecture summary..."
                      value={currentProject.tagline}
                      onChange={(e) =>
                        setCurrentProject({ ...currentProject, tagline: e.target.value })
                      }
                    />
                  </div>

                  {/* 6. Visibility Toggles */}
                  <div className="apm-toggle-row">
                    <label className="apm-toggle-item">
                      <input
                        type="checkbox"
                        className="apm-toggle-checkbox"
                        checked={currentProject.isActive}
                        onChange={(e) =>
                          setCurrentProject({ ...currentProject, isActive: e.target.checked })
                        }
                      />
                      <span>Active on Website (Visible)</span>
                    </label>

                    <label className="apm-toggle-item">
                      <input
                        type="checkbox"
                        className="apm-toggle-checkbox"
                        checked={currentProject.featured}
                        onChange={(e) =>
                          setCurrentProject({ ...currentProject, featured: e.target.checked })
                        }
                      />
                      <span>Featured Project</span>
                    </label>
                  </div>
                </div>

                <div className="apm-modal-footer">
                  <button
                    type="button"
                    className="apm-btn-secondary"
                    onClick={() => setIsModalOpen(false)}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="apm-btn-primary" disabled={saving}>
                    {saving ? (
                      <>
                        <RefreshCw size={14} className="animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <span>{modalMode === 'create' ? 'Create Project' : 'Save Changes'}</span>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Dialog */}
        {deleteTarget && (
          <div className="apm-modal-backdrop" onClick={() => !deleting && setDeleteTarget(null)}>
            <div className="apm-dialog-box" onClick={(e) => e.stopPropagation()}>
              <div className="apm-dialog-icon">
                <Trash2 size={24} />
              </div>
              <h3 className="apm-dialog-title">Delete Project?</h3>
              <p className="apm-dialog-desc">
                Are you sure you want to delete <strong>"{deleteTarget.title}"</strong>? This project will be permanently removed from your portfolio.
              </p>
              <div className="apm-dialog-actions">
                <button
                  type="button"
                  className="apm-btn-secondary"
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleting}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="apm-btn-danger"
                  onClick={handleConfirmDelete}
                  disabled={deleting}
                >
                  {deleting ? 'Deleting...' : 'Yes, Delete Project'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

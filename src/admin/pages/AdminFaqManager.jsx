import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  HelpCircle,
  Plus,
  Trash2,
  Edit3,
  Star,
  CheckCircle2,
  XCircle,
  Search,
  ChevronDown,
  ChevronUp,
  Save,
  X,
  RefreshCw,
  AlertCircle,
  ExternalLink,
  Tag,
  Home,
  Users,
  Layers,
  Briefcase,
  Newspaper,
  Phone,
  ListFilter,
  Globe,
  ArrowRight
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import { faqApi } from '../../api';
import '../styles/AdminFaqManager.css';

// Page Tabs configuration
export const PAGE_CONFIGS = [
  {
    id: 'home',
    label: 'Home Page',
    icon: Home,
    path: '/',
    badgeClass: 'afm-page-badge--home',
    desc: 'Appears in the landing page FAQ section (includes single featured question selector).',
  },
  {
    id: 'about',
    label: 'About Us',
    icon: Users,
    path: '/about-us',
    badgeClass: 'afm-page-badge--about',
    desc: 'Appears exclusively on the /about-us page.',
  },
  {
    id: 'services',
    label: 'Services',
    icon: Layers,
    path: '/services-we-provide',
    badgeClass: 'afm-page-badge--services',
    desc: 'Appears on /services-we-provide and dynamic service detail pages.',
  },
  {
    id: 'portfolio',
    label: 'Portfolio',
    icon: Briefcase,
    path: '/portfolio',
    badgeClass: 'afm-page-badge--portfolio',
    desc: 'Appears on /portfolio and case studies showcase.',
  },
  {
    id: 'news',
    label: 'News & Blog',
    icon: Newspaper,
    path: '/news-and-article',
    badgeClass: 'afm-page-badge--news',
    desc: 'Appears on /news-and-article and technical insights section.',
  },
  {
    id: 'contact',
    label: 'Contact Us',
    icon: Phone,
    path: '/contact-us',
    badgeClass: 'afm-page-badge--contact',
    desc: 'Appears on /contact-us before discovery inquiries.',
  },
  {
    id: 'general',
    label: 'General / FAQ',
    icon: Globe,
    path: '/faq',
    badgeClass: 'afm-page-badge--general',
    desc: 'General company questions & full /faq knowledge base.',
  },
  {
    id: 'ALL',
    label: 'All Questions',
    icon: ListFilter,
    path: '/faq',
    badgeClass: 'afm-page-badge--all',
    desc: 'Universal overview across all website pages.',
  },
];

export default function AdminFaqManager() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [activePageTab, setActivePageTab] = useState('home');

  // Modal State for Create / Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState(null); // null = creating, object = editing
  const [formPage, setFormPage] = useState('home');
  const [formQuestion, setFormQuestion] = useState('');
  const [formAnswer, setFormAnswer] = useState('');
  const [formCategory, setFormCategory] = useState('General');
  const [formCustomCategory, setFormCustomCategory] = useState('');
  const [formOrder, setFormOrder] = useState(1);
  const [formIsActive, setFormIsActive] = useState(true);
  const [formIsLandingFeatured, setFormIsLandingFeatured] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Delete confirmation
  const [deletingId, setDeletingId] = useState(null);

  // Fetch all FAQs for Admin
  const fetchFaqs = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await faqApi.getAdminFaqs();
      if (res?.success && Array.isArray(res?.data?.faqs)) {
        setFaqs(res.data.faqs);
      } else {
        setFaqs([]);
      }
    } catch (err) {
      console.error('Error fetching admin FAQs:', err);
      setError(err?.message || 'Failed to fetch FAQs from backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaqs();
  }, []);

  const showNotification = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  // Distinct categories list
  const existingCategories = useMemo(() => {
    const set = new Set([
      'General',
      'Process & Timelines',
      'Support & SLA',
      'Technical & SEO',
      'Billing & Pricing',
      'About BER',
      'Technology',
      'Mobile Apps',
      'Case Studies',
      'Discovery',
    ]);
    faqs.forEach((f) => {
      if (f.category) set.add(f.category);
    });
    return Array.from(set);
  }, [faqs]);

  // Page item counts
  const pageCounts = useMemo(() => {
    const counts = { ALL: faqs.length };
    PAGE_CONFIGS.forEach((cfg) => {
      if (cfg.id !== 'ALL') {
        counts[cfg.id] = faqs.filter(
          (f) => (f.page || 'home').toLowerCase() === cfg.id
        ).length;
      }
    });
    return counts;
  }, [faqs]);

  // Filtered FAQs (respecting active page tab, category, and search query)
  const filteredFaqs = useMemo(() => {
    return faqs.filter((faq) => {
      const faqPage = (faq.page || 'home').toLowerCase();
      const matchPage = activePageTab === 'ALL' || faqPage === activePageTab;
      const matchCat =
        selectedCategory === 'ALL' ||
        faq.category?.toLowerCase() === selectedCategory.toLowerCase();
      const matchSearch =
        !searchQuery.trim() ||
        faq.question?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.answer?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faqPage.includes(searchQuery.toLowerCase());
      return matchPage && matchCat && matchSearch;
    });
  }, [faqs, activePageTab, selectedCategory, searchQuery]);

  // Current active page config details
  const activePageConfig = useMemo(() => {
    return PAGE_CONFIGS.find((cfg) => cfg.id === activePageTab) || PAGE_CONFIGS[0];
  }, [activePageTab]);

  // Open Create Modal
  const handleOpenCreateModal = () => {
    setEditingFaq(null);
    setFormPage(activePageTab !== 'ALL' ? activePageTab : 'home');
    setFormQuestion('');
    setFormAnswer('');
    setFormCategory('General');
    setFormCustomCategory('');

    // Local count for that page
    const currentTabCount = faqs.filter(
      (f) => (f.page || 'home').toLowerCase() === (activePageTab !== 'ALL' ? activePageTab : 'home')
    ).length;
    setFormOrder(currentTabCount + 1);

    setFormIsActive(true);
    setFormIsLandingFeatured(false);
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (faq) => {
    setEditingFaq(faq);
    setFormPage(faq.page || 'home');
    setFormQuestion(faq.question || '');
    setFormAnswer(faq.answer || '');
    if (existingCategories.includes(faq.category)) {
      setFormCategory(faq.category || 'General');
      setFormCustomCategory('');
    } else {
      setFormCategory('OTHER');
      setFormCustomCategory(faq.category || '');
    }
    setFormOrder(faq.order ?? 1);
    setFormIsActive(faq.isActive !== false);
    setFormIsLandingFeatured(Boolean(faq.isLandingFeatured));
    setIsModalOpen(true);
  };

  // Close Modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingFaq(null);
  };

  // Form Submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formQuestion.trim()) {
      alert('Please enter the question text.');
      return;
    }
    if (!formAnswer.trim()) {
      alert('Please enter the answer text.');
      return;
    }

    const resolvedCategory =
      formCategory === 'OTHER'
        ? formCustomCategory.trim() || 'General'
        : formCategory;

    const targetPage = formPage ? formPage.trim().toLowerCase() : 'home';

    const payload = {
      question: formQuestion.trim(),
      answer: formAnswer.trim(),
      category: resolvedCategory,
      page: targetPage,
      order: Number(formOrder) || 1,
      isActive: Boolean(formIsActive),
      isLandingFeatured: targetPage === 'home' ? Boolean(formIsLandingFeatured) : false,
    };

    setSubmitting(true);
    try {
      if (editingFaq) {
        // Update
        const res = await faqApi.updateFaq(editingFaq._id, payload);
        if (res?.success) {
          showNotification(`FAQ updated for ${targetPage.toUpperCase()} page.`);
          handleCloseModal();
          fetchFaqs();
        } else {
          alert(res?.message || 'Failed to update FAQ');
        }
      } else {
        // Create
        const res = await faqApi.createFaq(payload);
        if (res?.success) {
          showNotification(`New FAQ added to ${targetPage.toUpperCase()} page.`);
          handleCloseModal();
          fetchFaqs();
        } else {
          alert(res?.message || 'Failed to create FAQ');
        }
      }
    } catch (err) {
      console.error('Save FAQ error:', err);
      alert(err?.message || 'Error occurred while saving FAQ.');
    } finally {
      setSubmitting(false);
    }
  };

  // Fast Toggle Active / Published status
  const handleToggleActive = async (faq) => {
    try {
      const res = await faqApi.updateFaq(faq._id, { isActive: !faq.isActive });
      if (res?.success) {
        setFaqs((prev) =>
          prev.map((item) =>
            item._id === faq._id ? { ...item, isActive: !item.isActive } : item
          )
        );
        showNotification(`FAQ marked as ${!faq.isActive ? 'Active' : 'Inactive'}.`);
      }
    } catch (err) {
      console.error('Toggle status error:', err);
      alert('Failed to update status.');
    }
  };

  // Fast Toggle Landing Featured status (Ensure only ONE is featured on Home)
  const handleToggleLandingFeatured = async (faq) => {
    try {
      const newFeaturedState = !faq.isLandingFeatured;
      const res = await faqApi.updateFaq(faq._id, { isLandingFeatured: newFeaturedState });
      if (res?.success) {
        setFaqs((prev) =>
          prev.map((item) => ({
            ...item,
            isLandingFeatured: item._id === faq._id ? newFeaturedState : false,
          }))
        );
        if (newFeaturedState) {
          showNotification('Set as the ONE Featured FAQ for Landing Page!');
        } else {
          showNotification('Unset from Landing Page featured slot.');
        }
      }
    } catch (err) {
      console.error('Toggle landing featured error:', err);
      alert('Failed to update landing featured status.');
    }
  };

  // Delete FAQ
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this FAQ item?')) {
      return;
    }

    try {
      setDeletingId(id);
      const res = await faqApi.deleteFaq(id);
      if (res?.success) {
        showNotification('FAQ item deleted.');
        fetchFaqs();
      } else {
        alert(res?.message || 'Failed to delete FAQ.');
      }
    } catch (err) {
      console.error('Delete error:', err);
      alert('Failed to delete FAQ item.');
    } finally {
      setDeletingId(null);
    }
  };

  // Reorder Up / Down within current tab
  const handleMoveOrder = async (index, direction) => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= filteredFaqs.length) return;

    const copy = [...filteredFaqs];
    const temp = copy[index];
    copy[index] = copy[targetIndex];
    copy[targetIndex] = temp;

    const items = copy.map((item, idx) => ({
      id: item._id,
      order: idx + 1,
    }));

    // Optimistic state update
    const idToOrder = {};
    items.forEach((it) => {
      idToOrder[it.id] = it.order;
    });

    setFaqs((prev) =>
      prev.map((f) => (idToOrder[f._id] !== undefined ? { ...f, order: idToOrder[f._id] } : f))
    );

    try {
      await faqApi.reorderFaqs(items);
      showNotification('FAQ display order updated.');
    } catch (err) {
      console.error('Reorder error:', err);
      fetchFaqs();
    }
  };

  // Stats for the active tab
  const activeTabFaqs = useMemo(() => {
    if (activePageTab === 'ALL') return faqs;
    return faqs.filter((f) => (f.page || 'home').toLowerCase() === activePageTab);
  }, [faqs, activePageTab]);

  const activeCount = activeTabFaqs.filter((f) => f.isActive).length;
  const currentLandingFaq = faqs.find((f) => f.isLandingFeatured && f.isActive) || faqs.find((f) => f.isLandingFeatured);

  // Helper for page badge
  const renderPageBadge = (pageKey) => {
    const key = (pageKey || 'home').toLowerCase();
    const cfg = PAGE_CONFIGS.find((c) => c.id === key) || { label: pageKey, badgeClass: 'afm-page-badge--general' };
    return <span className={`afm-page-badge ${cfg.badgeClass}`}>{cfg.label}</span>;
  };

  return (
    <AdminLayout activeTab="faqs">
      <div className="afm-container">
        {/* Top Header & Breadcrumb */}
        <div className="afm-top-bar">
          <div className="afm-top-left">
            <div className="afm-header-badge">
              <HelpCircle size={18} />
              <span>Multi-Page Dynamic FAQ Hub</span>
            </div>
            <h1 className="afm-main-title">Page-Specific FAQ Manager</h1>
            <p className="afm-subtitle">
              Manage custom, targeted FAQs for every individual page. Select a tab below to edit questions for that specific page.
            </p>
          </div>

          <div className="afm-top-actions">
            <button
              type="button"
              className="afm-btn-refresh"
              onClick={fetchFaqs}
              title="Refresh FAQ list"
            >
              <RefreshCw size={16} className={loading ? 'afm-spin' : ''} />
              <span>Refresh</span>
            </button>

            <Link
              to={activePageConfig.path}
              target="_blank"
              rel="noopener noreferrer"
              className="afm-btn-preview"
              title={`View ${activePageConfig.label} live`}
            >
              <ExternalLink size={16} />
              <span>Preview Live Page</span>
            </Link>

            <button
              type="button"
              className="afm-btn-add"
              onClick={handleOpenCreateModal}
            >
              <Plus size={18} />
              <span>Add FAQ to {activePageTab !== 'ALL' ? activePageConfig.label : 'Website'}</span>
            </button>
          </div>
        </div>

        {/* Global Notifications */}
        {notice && (
          <div className="afm-alert afm-alert--success">
            <CheckCircle2 size={18} />
            <span>{notice}</span>
          </div>
        )}

        {error && (
          <div className="afm-alert afm-alert--error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* 1. INTERACTIVE PAGE TABS STRIP */}
        <div className="afm-page-tabs-wrap">
          <div className="afm-page-tabs-header">
            <span className="afm-tabs-title">Select Page to Manage FAQs:</span>
            <span className="afm-tabs-sub">Each tab powers its own dedicated page on the live website</span>
          </div>

          <div className="afm-page-tabs">
            {PAGE_CONFIGS.map((cfg) => {
              const IconComp = cfg.icon;
              const isActive = activePageTab === cfg.id;
              const count = pageCounts[cfg.id] || 0;

              return (
                <button
                  key={cfg.id}
                  type="button"
                  className={`afm-tab-btn ${isActive ? 'is-active' : ''}`}
                  onClick={() => setActivePageTab(cfg.id)}
                >
                  <IconComp size={16} className="afm-tab-icon" />
                  <span className="afm-tab-label">{cfg.label}</span>
                  <span className={`afm-tab-count ${count > 0 ? 'has-items' : 'is-zero'}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Page Info Strip */}
        <div className="afm-tab-info-strip">
          <div className="afm-tab-info-left">
            <div className="afm-tab-info-icon">
              <activePageConfig.icon size={18} />
            </div>
            <div>
              <div className="afm-tab-info-title">
                Managing: <strong>{activePageConfig.label} FAQs</strong>
                <span className="afm-tab-info-route">{activePageConfig.path}</span>
              </div>
              <p className="afm-tab-info-desc">{activePageConfig.desc}</p>
            </div>
          </div>

          <div className="afm-tab-info-right">
            <Link
              to={activePageConfig.path}
              target="_blank"
              rel="noopener noreferrer"
              className="afm-tab-preview-link"
            >
              <span>Open {activePageConfig.label} Live</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* Executive Metrics Strip for Current Tab */}
        <div className="afm-stats-grid">
          <div className="afm-stat-card">
            <div className="afm-stat-icon-box afm-stat-icon-box--blue">
              <HelpCircle size={22} />
            </div>
            <div>
              <span className="afm-stat-label">
                {activePageTab === 'ALL' ? 'Total Questions' : `${activePageConfig.label} FAQs`}
              </span>
              <strong className="afm-stat-val">{activeTabFaqs.length}</strong>
            </div>
          </div>

          <div className="afm-stat-card">
            <div className="afm-stat-icon-box afm-stat-icon-box--green">
              <CheckCircle2 size={22} />
            </div>
            <div>
              <span className="afm-stat-label">Active / Live</span>
              <strong className="afm-stat-val">{activeCount}</strong>
            </div>
          </div>

          <div className="afm-stat-card afm-stat-card--landing">
            <div className="afm-stat-icon-box afm-stat-icon-box--gold">
              <Star size={22} />
            </div>
            <div className="afm-stat-info-landing">
              <span className="afm-stat-label">⭐ Landing Page (Only 1 Featured FAQ)</span>
              <strong
                className="afm-stat-val-truncate"
                title={currentLandingFaq?.question || 'None Selected'}
              >
                {currentLandingFaq ? currentLandingFaq.question : 'No featured FAQ selected'}
              </strong>
            </div>
          </div>

          <div className="afm-stat-card">
            <div className="afm-stat-icon-box afm-stat-icon-box--purple">
              <Tag size={22} />
            </div>
            <div>
              <span className="afm-stat-label">Active Categories</span>
              <strong className="afm-stat-val">{existingCategories.length}</strong>
            </div>
          </div>
        </div>

        {/* Control & Filter Strip */}
        <div className="afm-filter-bar">
          <div className="afm-search-wrap">
            <Search size={17} className="afm-search-icon" />
            <input
              type="text"
              placeholder={`Search in ${activePageConfig.label} FAQs...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="afm-search-input"
            />
            {searchQuery && (
              <button
                type="button"
                className="afm-search-clear"
                onClick={() => setSearchQuery('')}
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="afm-category-filter">
            <span className="afm-filter-lbl">Category:</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="afm-category-select"
            >
              <option value="ALL">All Categories ({activeTabFaqs.length})</option>
              {existingCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* FAQ List Content */}
        <div className="afm-list-card">
          {loading ? (
            <div className="afm-state-box">
              <div className="afm-spinner" />
              <p>Loading questions for {activePageConfig.label}...</p>
            </div>
          ) : filteredFaqs.length === 0 ? (
            <div className="afm-state-box">
              <HelpCircle size={44} className="afm-state-icon" />
              <h3>No FAQ Items Found for {activePageConfig.label}</h3>
              <p>
                {searchQuery || selectedCategory !== 'ALL'
                  ? 'No questions match your current search or category filter.'
                  : `Currently there are no questions configured for the ${activePageConfig.label}. Click below to add the first one!`}
              </p>
              <button
                type="button"
                className="afm-btn-add afm-btn-add--inline"
                onClick={handleOpenCreateModal}
              >
                <Plus size={16} />
                <span>Add Question to {activePageConfig.label}</span>
              </button>
            </div>
          ) : (
            <div className="afm-table-wrap">
              <table className="afm-table">
                <thead>
                  <tr>
                    <th style={{ width: '60px' }}>Order</th>
                    <th>Question & Answer Details</th>
                    <th style={{ width: '130px' }}>Target Page</th>
                    <th style={{ width: '140px' }}>Category</th>
                    <th style={{ width: '120px' }}>Status</th>
                    {activePageTab === 'home' || activePageTab === 'ALL' ? (
                      <th style={{ width: '150px' }}>Landing (1 FAQ)</th>
                    ) : null}
                    <th style={{ width: '110px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFaqs.map((faq, index) => (
                    <tr
                      key={faq._id}
                      className={`afm-row ${faq.isLandingFeatured ? 'afm-row--featured' : ''} ${
                        !faq.isActive ? 'afm-row--inactive' : ''
                      }`}
                    >
                      {/* Order Controls */}
                      <td className="afm-td-order">
                        <div className="afm-order-box">
                          <span className="afm-order-badge">#{faq.order ?? index + 1}</span>
                          <div className="afm-order-arrows">
                            <button
                              type="button"
                              className="afm-order-btn"
                              disabled={index === 0}
                              onClick={() => handleMoveOrder(index, 'up')}
                              title="Move up"
                            >
                              <ChevronUp size={14} />
                            </button>
                            <button
                              type="button"
                              className="afm-order-btn"
                              disabled={index === filteredFaqs.length - 1}
                              onClick={() => handleMoveOrder(index, 'down')}
                              title="Move down"
                            >
                              <ChevronDown size={14} />
                            </button>
                          </div>
                        </div>
                      </td>

                      {/* Question & Answer Preview */}
                      <td className="afm-td-content">
                        <div className="afm-q-wrap">
                          <h4 className="afm-q-title">{faq.question}</h4>
                          <p className="afm-a-preview">{faq.answer}</p>
                        </div>
                      </td>

                      {/* Target Page Badge */}
                      <td className="afm-td-page">
                        {renderPageBadge(faq.page)}
                      </td>

                      {/* Category Tag */}
                      <td className="afm-td-cat">
                        <span className="afm-cat-tag">
                          {faq.category || 'General'}
                        </span>
                      </td>

                      {/* Active Status Switch */}
                      <td className="afm-td-status">
                        <button
                          type="button"
                          className={`afm-status-pill ${
                            faq.isActive ? 'is-active' : 'is-inactive'
                          }`}
                          onClick={() => handleToggleActive(faq)}
                          title="Click to toggle Active / Inactive"
                        >
                          {faq.isActive ? (
                            <>
                              <CheckCircle2 size={13} />
                              <span>Active</span>
                            </>
                          ) : (
                            <>
                              <XCircle size={13} />
                              <span>Inactive</span>
                            </>
                          )}
                        </button>
                      </td>

                      {/* Landing Featured (for Home / Landing page) */}
                      {(activePageTab === 'home' || activePageTab === 'ALL') && (
                        <td className="afm-td-featured">
                          {(faq.page || 'home').toLowerCase() === 'home' ? (
                            <button
                              type="button"
                              className={`afm-star-btn ${
                                faq.isLandingFeatured ? 'is-featured' : ''
                              }`}
                              onClick={() => handleToggleLandingFeatured(faq)}
                              title={
                                faq.isLandingFeatured
                                  ? 'This question is currently shown on the Landing Page'
                                  : 'Click to make this the ONE question on the Landing Page'
                              }
                            >
                              <Star size={14} className="afm-star-icon" />
                              <span>
                                {faq.isLandingFeatured ? '⭐ Landing (1)' : 'Set Landing'}
                              </span>
                            </button>
                          ) : (
                            <span className="afm-na-text">—</span>
                          )}
                        </td>
                      )}

                      {/* Actions */}
                      <td className="afm-td-actions">
                        <div className="afm-actions-wrap">
                          <button
                            type="button"
                            className="afm-action-btn afm-action-btn--edit"
                            onClick={() => handleOpenEditModal(faq)}
                            title="Edit FAQ"
                          >
                            <Edit3 size={15} />
                          </button>

                          <button
                            type="button"
                            className="afm-action-btn afm-action-btn--delete"
                            onClick={() => handleDelete(faq._id)}
                            disabled={deletingId === faq._id}
                            title="Delete FAQ"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Modal: Create / Edit FAQ */}
        {isModalOpen && (
          <div className="afm-modal-backdrop" onClick={handleCloseModal}>
            <div
              className="afm-modal-card"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="afm-modal-header">
                <div className="afm-modal-title-wrap">
                  <div className="afm-modal-icon-box">
                    {editingFaq ? <Edit3 size={20} /> : <Plus size={20} />}
                  </div>
                  <div>
                    <h3 className="afm-modal-title">
                      {editingFaq ? 'Edit Frequently Asked Question' : 'Create New FAQ Item'}
                    </h3>
                    <p className="afm-modal-desc">
                      Configure question wording, answer text, and assign to a specific page.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  className="afm-modal-close"
                  onClick={handleCloseModal}
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="afm-form">
                {/* Target Page Selector */}
                <div className="afm-form-group">
                  <label className="afm-label">
                    Target Website Page <span className="afm-req">*</span>
                  </label>
                  <select
                    value={formPage}
                    onChange={(e) => setFormPage(e.target.value)}
                    className="afm-select afm-select--highlight"
                  >
                    <option value="home">🏠 Home Page (/)</option>
                    <option value="about">🏢 About Us (/about-us)</option>
                    <option value="services">⚙️ Services (/services-we-provide)</option>
                    <option value="portfolio">💼 Portfolio (/portfolio)</option>
                    <option value="news">📰 News & Blog (/news-and-article)</option>
                    <option value="contact">📞 Contact Us (/contact-us)</option>
                    <option value="general">🌐 General / Dedicated FAQ (/faq)</option>
                    <option value="all">🌐 Universal (Appears on All Pages)</option>
                  </select>
                  <span className="afm-hint">
                    This question will appear live on the selected page's FAQ accordion.
                  </span>
                </div>

                {/* Question */}
                <div className="afm-form-group">
                  <label className="afm-label">
                    Question Text <span className="afm-req">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. How long does a typical digital project take?"
                    value={formQuestion}
                    onChange={(e) => setFormQuestion(e.target.value)}
                    className="afm-input"
                  />
                </div>

                {/* Answer */}
                <div className="afm-form-group">
                  <label className="afm-label">
                    Comprehensive Answer Text <span className="afm-req">*</span>
                  </label>
                  <textarea
                    required
                    rows={5}
                    placeholder="Provide a clear, authoritative, and helpful answer for prospective clients..."
                    value={formAnswer}
                    onChange={(e) => setFormAnswer(e.target.value)}
                    className="afm-textarea"
                  />
                </div>

                {/* Category Selection */}
                <div className="afm-form-row">
                  <div className="afm-form-group afm-flex-1">
                    <label className="afm-label">Category</label>
                    <select
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value)}
                      className="afm-select"
                    >
                      {existingCategories.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                      <option value="OTHER">+ Add Custom Category...</option>
                    </select>
                  </div>

                  {formCategory === 'OTHER' && (
                    <div className="afm-form-group afm-flex-1">
                      <label className="afm-label">Custom Category Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Enterprise Cloud"
                        value={formCustomCategory}
                        onChange={(e) => setFormCustomCategory(e.target.value)}
                        className="afm-input"
                      />
                    </div>
                  )}

                  <div className="afm-form-group afm-w-100">
                    <label className="afm-label">Display Order</label>
                    <input
                      type="number"
                      min={1}
                      value={formOrder}
                      onChange={(e) => setFormOrder(e.target.value)}
                      className="afm-input"
                    />
                  </div>
                </div>

                {/* Switches / Checkboxes */}
                <div className="afm-toggles-strip">
                  {/* Active Toggle */}
                  <label className="afm-toggle-card">
                    <input
                      type="checkbox"
                      checked={formIsActive}
                      onChange={(e) => setFormIsActive(e.target.checked)}
                      className="afm-toggle-input"
                    />
                    <div className="afm-toggle-text">
                      <span className="afm-toggle-title">Active & Published</span>
                      <span className="afm-toggle-desc">
                        Visible on website FAQ section for {formPage.toUpperCase()}.
                      </span>
                    </div>
                  </label>

                  {/* Landing Featured Toggle (Only for Home page) */}
                  {formPage === 'home' && (
                    <label className="afm-toggle-card afm-toggle-card--featured">
                      <input
                        type="checkbox"
                        checked={formIsLandingFeatured}
                        onChange={(e) => setFormIsLandingFeatured(e.target.checked)}
                        className="afm-toggle-input"
                      />
                      <div className="afm-toggle-text">
                        <span className="afm-toggle-title">
                          ⭐ Set as ONE Featured FAQ for Landing Page
                        </span>
                        <span className="afm-toggle-desc">
                          Per requirement, the landing page shows 1 featured question. Enabling this selects this item.
                        </span>
                      </div>
                    </label>
                  )}
                </div>

                {/* Form Buttons */}
                <div className="afm-modal-footer">
                  <button
                    type="button"
                    className="afm-btn-cancel"
                    onClick={handleCloseModal}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="afm-btn-save"
                    disabled={submitting}
                  >
                    <Save size={16} />
                    <span>
                      {submitting ? 'Saving...' : editingFaq ? 'Save Changes' : 'Create FAQ'}
                    </span>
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

import React, { useState, useEffect, useRef } from 'react';
import {
  Save,
  Plus,
  Trash2,
  UploadCloud,
  CheckCircle,
  AlertCircle,
  ExternalLink,
  Search,
} from 'lucide-react';
import { serviceApi } from '../../api';

const BLANK_SUB = {
  parentSlug: 'website-designing-development',
  slug: '',
  title: '',
  metaTitle: '',
  metaDescription: '',
  keywords: [],
  eyebrow: 'Specialized Service Solution',
  badge: '',
  tagline: '',
  short: '',
  order: 1,
  heroImage: '',
  image: '',
  overview: [''],
  capabilities: [],
  keyDeliverables: {
    eyebrow: 'Core Architecture',
    title: 'Explore Key Deliverables & Systems',
    subtitle: 'Select any module to inspect detailed deliverables.',
    items: [],
  },
  techStack: [],
  techStackHeader: { eyebrow: 'Battle-Tested Stack', title: 'Technologies & Platforms', subtitle: '' },
  process: [],
  processHeader: { eyebrow: 'Execution Roadmap', title: 'Our 4-Step Delivery Process', subtitle: '' },
  benefits: [],
  benefitsHeader: { eyebrow: 'Measurable ROI', title: 'Target Business Outcomes', subtitle: '' },
  guarantees: [],
  useCases: [],
  faqs: [],
  finalCta: {
    title: 'Ready to launch your project?',
    desc: 'Speak directly with our senior specialists for a tailored roadmap and quote.',
    buttonText: 'Get Free Consultation',
  },
  isActive: true,
};

export default function AdminSubServicesPanel({ parentServices = [] }) {
  const [subServices, setSubServices] = useState([]);
  const [filterParent, setFilterParent] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [activeTab, setActiveTab] = useState('seo'); // 'seo' | 'overview' | 'deliverables' | 'techProcess' | 'faqsCta'
  const [formData, setFormData] = useState(BLANK_SUB);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState(null);
  const [error, setError] = useState(null);
  const fileRef = useRef(null);

  const showNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const fetchSubServices = async (preserveId = null) => {
    setLoading(true);
    setError(null);
    try {
      const res = await serviceApi.getAdminSubServices();
      if (res?.success && Array.isArray(res?.data?.subServices)) {
        const list = res.data.subServices;
        setSubServices(list);
        const match = preserveId && preserveId !== 'new'
          ? list.find((s) => s._id === preserveId)
          : list[0];
        if (preserveId === 'new') {
          setSelectedId('new');
          setFormData({
            ...BLANK_SUB,
            parentSlug: parentServices[0]?.slug || 'website-designing-development',
          });
        } else if (match) {
          setSelectedId(match._id);
          setFormData({ ...BLANK_SUB, ...match });
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to load sub-services.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubServices();
  }, []);

  const filteredList = subServices.filter((s) => {
    if (filterParent !== 'ALL' && s.parentSlug !== filterParent) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        (s.title || '').toLowerCase().includes(q) ||
        (s.slug || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleSelect = (item) => {
    setSelectedId(item._id);
    setFormData({ ...BLANK_SUB, ...item });
    setError(null);
  };

  const handleNew = () => {
    setSelectedId('new');
    setFormData({
      ...BLANK_SUB,
      parentSlug: filterParent !== 'ALL' ? filterParent : (parentServices[0]?.slug || 'website-designing-development'),
      order: filteredList.length + 1,
    });
    setActiveTab('seo');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.title?.trim() || !formData.slug?.trim() || !formData.parentSlug?.trim()) {
      setError('Parent Category, Title, and URL Slug are required.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const payload = {
        ...formData,
        slug: formData.slug.toLowerCase().trim(),
        parentSlug: formData.parentSlug.toLowerCase().trim(),
      };
      let res;
      if (selectedId === 'new') {
        res = await serviceApi.createSubService(payload);
      } else {
        res = await serviceApi.updateSubService(selectedId, payload);
      }
      if (res?.success && res?.data?.subService) {
        showNotice(`Saved "${res.data.subService.title}" successfully!`);
        await fetchSubServices(res.data.subService._id);
      } else {
        throw new Error(res?.message || 'Save failed.');
      }
    } catch (err) {
      setError(err.message || 'Failed to save sub-service.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedId || selectedId === 'new') return;
    if (!window.confirm(`Delete "${formData.title}" permanently?`)) return;
    try {
      await serviceApi.deleteSubService(selectedId);
      showNotice('Sub-service deleted.');
      await fetchSubServices();
    } catch (err) {
      setError(err.message || 'Failed to delete.');
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await serviceApi.uploadImage(fd);
      if (res?.success && res?.data?.url) {
        setFormData((prev) => ({ ...prev, heroImage: res.data.url, image: res.data.url }));
        showNotice('Image uploaded! Click Save Changes to apply.');
      }
    } catch (err) {
      setError(err.message || 'Image upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const updateArrayItem = (key, idx, field, val) => {
    setFormData((prev) => {
      const arr = [...(prev[key] || [])];
      if (field === null) arr[idx] = val;
      else arr[idx] = { ...arr[idx], [field]: val };
      return { ...prev, [key]: arr };
    });
  };

  const addArrayItem = (key, template) => {
    setFormData((prev) => ({ ...prev, [key]: [...(prev[key] || []), template] }));
  };

  const removeArrayItem = (key, idx) => {
    setFormData((prev) => ({
      ...prev,
      [key]: (prev[key] || []).filter((_, i) => i !== idx),
    }));
  };

  return (
    <div style={{ marginTop: 12 }}>
      {notice && (
        <div className="asm-alert asm-alert--success" style={{ marginBottom: 14 }}>
          <CheckCircle size={16} />
          <span>{notice}</span>
        </div>
      )}
      {error && (
        <div className="asm-alert asm-alert--error" style={{ marginBottom: 14 }}>
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      <div className="asm-layout">
        {/* Left List */}
        <aside className="asm-sidebar">
          <div style={{ padding: '12px', borderBottom: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <select
              className="asm-input"
              value={filterParent}
              onChange={(e) => setFilterParent(e.target.value)}
            >
              <option value="ALL">All 7 Categories ({subServices.length})</option>
              {parentServices.map((p) => (
                <option key={p.slug} value={p.slug}>{p.title}</option>
              ))}
            </select>
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: 10, top: 11, color: '#94a3b8' }} />
              <input
                type="text"
                className="asm-input"
                style={{ paddingLeft: 30 }}
                placeholder="Filter sub-services..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <button type="button" className="asm-btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={handleNew}>
              <Plus size={15} />
              <span>New Sub-Service</span>
            </button>
          </div>

          <div className="asm-list" style={{ maxHeight: '62vh', overflowY: 'auto' }}>
            {loading ? (
              <p style={{ padding: 16, color: '#64748b' }}>Loading...</p>
            ) : (
              filteredList.map((item) => (
                <button
                  key={item._id}
                  type="button"
                  className={`asm-list-item ${selectedId === item._id ? 'is-active' : ''}`}
                  onClick={() => handleSelect(item)}
                >
                  <div className="asm-list-item-title">{item.title}</div>
                  <div className="asm-list-item-slug">/{item.parentSlug}/{item.slug}</div>
                </button>
              ))
            )}
          </div>
        </aside>

        {/* Right Editor */}
        <form className="asm-editor" onSubmit={handleSave}>
          <div className="asm-editor-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.15rem', color: '#20285b' }}>
                {selectedId === 'new' ? 'Create Sub-Service' : formData.title || 'Edit Sub-Service'}
              </h2>
              {selectedId !== 'new' && formData.slug && (
                <a
                  href={`/services/${formData.parentSlug}/${formData.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{ fontSize: '0.8rem', color: '#1385ac', display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 4 }}
                >
                  <span>/services/{formData.parentSlug}/{formData.slug}</span>
                  <ExternalLink size={12} />
                </a>
              )}
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              {selectedId !== 'new' && (
                <button type="button" className="asm-btn-danger" onClick={handleDelete}>
                  <Trash2 size={15} />
                  <span>Delete</span>
                </button>
              )}
              <button type="submit" className="asm-btn-primary" disabled={saving}>
                <Save size={15} />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </div>

          {/* Sub-Tabs */}
          <div className="asm-tabs" style={{ marginBottom: 18 }}>
            {[
              ['seo', '1. Basic & SEO'],
              ['overview', '2. Overview & Problems'],
              ['deliverables', '3. Deliverables'],
              ['techProcess', '4. Tech, Process & ROI'],
              ['faqsCta', '5. Guarantees, FAQs & CTA'],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`asm-tab ${activeTab === id ? 'is-active' : ''}`}
                onClick={() => setActiveTab(id)}
              >
                {label}
              </button>
            ))}
          </div>

          {/* TAB 1: BASIC & SEO */}
          {activeTab === 'seo' && (
            <div className="asm-form-grid">
              <div className="asm-field">
                <label>Parent Category *</label>
                <select
                  className="asm-input"
                  value={formData.parentSlug}
                  onChange={(e) => setFormData({ ...formData, parentSlug: e.target.value })}
                >
                  {parentServices.map((p) => (
                    <option key={p.slug} value={p.slug}>{p.title}</option>
                  ))}
                </select>
              </div>
              <div className="asm-field">
                <label>Order</label>
                <input
                  type="number"
                  className="asm-input"
                  value={formData.order || 0}
                  onChange={(e) => setFormData({ ...formData, order: Number(e.target.value) })}
                />
              </div>
              <div className="asm-field">
                <label>Sub-Service Title *</label>
                <input
                  type="text"
                  className="asm-input"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>
              <div className="asm-field">
                <label>URL Slug *</label>
                <input
                  type="text"
                  className="asm-input"
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  required
                />
              </div>
              <div className="asm-field asm-field--full">
                <label>SEO Meta Title</label>
                <input
                  type="text"
                  className="asm-input"
                  value={formData.metaTitle || ''}
                  onChange={(e) => setFormData({ ...formData, metaTitle: e.target.value })}
                />
              </div>
              <div className="asm-field asm-field--full">
                <label>SEO Meta Description (140–160 chars)</label>
                <textarea
                  rows="2"
                  className="asm-input"
                  value={formData.metaDescription || ''}
                  onChange={(e) => setFormData({ ...formData, metaDescription: e.target.value })}
                />
              </div>
              <div className="asm-field asm-field--full">
                <label>SEO Keywords (comma-separated)</label>
                <input
                  type="text"
                  className="asm-input"
                  value={Array.isArray(formData.keywords) ? formData.keywords.join(', ') : ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      keywords: e.target.value.split(',').map((k) => k.trim()).filter(Boolean),
                    })
                  }
                />
              </div>
              <div className="asm-field">
                <label>Eyebrow</label>
                <input
                  type="text"
                  className="asm-input"
                  value={formData.eyebrow || ''}
                  onChange={(e) => setFormData({ ...formData, eyebrow: e.target.value })}
                />
              </div>
              <div className="asm-field">
                <label>Hero Badge</label>
                <input
                  type="text"
                  className="asm-input"
                  value={formData.badge || ''}
                  onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                />
              </div>
              <div className="asm-field">
                <label>Status</label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, fontWeight: 500 }}>
                  <input
                    type="checkbox"
                    checked={formData.isActive !== false}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  />
                  <span>Active (Published on Website)</span>
                </label>
              </div>
              <div className="asm-field">
                <label>Hero Image URL & Upload</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    type="text"
                    className="asm-input"
                    value={formData.heroImage || ''}
                    onChange={(e) => setFormData({ ...formData, heroImage: e.target.value, image: e.target.value })}
                  />
                  <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleImageUpload} />
                  <button
                    type="button"
                    className="asm-btn-secondary"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                  >
                    <UploadCloud size={15} />
                    <span>{uploading ? '...' : 'Upload'}</span>
                  </button>
                </div>
              </div>
              <div className="asm-field asm-field--full">
                <label>Tagline (Hero Subtitle)</label>
                <input
                  type="text"
                  className="asm-input"
                  value={formData.tagline || ''}
                  onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                />
              </div>
              <div className="asm-field asm-field--full">
                <label>Short Card Summary</label>
                <textarea
                  rows="2"
                  className="asm-input"
                  value={formData.short || ''}
                  onChange={(e) => setFormData({ ...formData, short: e.target.value })}
                />
              </div>
            </div>
          )}

          {/* TAB 2: OVERVIEW & PROBLEMS */}
          {activeTab === 'overview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <strong>Detailed Overview Paragraphs</strong>
                  <button type="button" className="asm-btn-secondary" onClick={() => addArrayItem('overview', '')}>
                    + Add Paragraph
                  </button>
                </div>
                {(formData.overview || []).map((p, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                    <textarea
                      rows="3"
                      className="asm-input"
                      value={p}
                      onChange={(e) => updateArrayItem('overview', idx, null, e.target.value)}
                    />
                    <button type="button" className="asm-btn-danger" onClick={() => removeArrayItem('overview', idx)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <strong>Business Problems / Capabilities</strong>
                  <button
                    type="button"
                    className="asm-btn-secondary"
                    onClick={() => addArrayItem('capabilities', { icon: 'Zap', title: '', desc: '' })}
                  >
                    + Add Item
                  </button>
                </div>
                {(formData.capabilities || []).map((cap, idx) => (
                  <div key={idx} style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: 12, marginBottom: 10 }}>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                      <input
                        className="asm-input"
                        placeholder="Title"
                        value={cap.title}
                        onChange={(e) => updateArrayItem('capabilities', idx, 'title', e.target.value)}
                      />
                      <button type="button" className="asm-btn-danger" onClick={() => removeArrayItem('capabilities', idx)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <textarea
                      rows="2"
                      className="asm-input"
                      placeholder="Description"
                      value={cap.desc}
                      onChange={(e) => updateArrayItem('capabilities', idx, 'desc', e.target.value)}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: DELIVERABLES */}
          {activeTab === 'deliverables' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="asm-form-grid">
                <div className="asm-field">
                  <label>Section Eyebrow</label>
                  <input
                    className="asm-input"
                    value={formData.keyDeliverables?.eyebrow || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        keyDeliverables: { ...(formData.keyDeliverables || {}), eyebrow: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="asm-field">
                  <label>Section Title</label>
                  <input
                    className="asm-input"
                    value={formData.keyDeliverables?.title || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        keyDeliverables: { ...(formData.keyDeliverables || {}), title: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="asm-field asm-field--full">
                  <label>Section Subtitle</label>
                  <input
                    className="asm-input"
                    value={formData.keyDeliverables?.subtitle || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        keyDeliverables: { ...(formData.keyDeliverables || {}), subtitle: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>Included Deliverable Modules</strong>
                <button
                  type="button"
                  className="asm-btn-secondary"
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      keyDeliverables: {
                        ...(prev.keyDeliverables || {}),
                        items: [
                          ...(prev.keyDeliverables?.items || []),
                          { title: '', desc: '', hudTag: '', metric: '', deliverables: [''] },
                        ],
                      },
                    }))
                  }
                >
                  + Add Module
                </button>
              </div>
              {(formData.keyDeliverables?.items || []).map((mod, mIdx) => (
                <div key={mIdx} style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: 14 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr auto', gap: 8, marginBottom: 8 }}>
                    <input
                      className="asm-input"
                      placeholder="Module Title"
                      value={mod.title || ''}
                      onChange={(e) => {
                        const items = [...formData.keyDeliverables.items];
                        items[mIdx] = { ...items[mIdx], title: e.target.value };
                        setFormData({ ...formData, keyDeliverables: { ...formData.keyDeliverables, items } });
                      }}
                    />
                    <input
                      className="asm-input"
                      placeholder="HUD Tag"
                      value={mod.hudTag || ''}
                      onChange={(e) => {
                        const items = [...formData.keyDeliverables.items];
                        items[mIdx] = { ...items[mIdx], hudTag: e.target.value };
                        setFormData({ ...formData, keyDeliverables: { ...formData.keyDeliverables, items } });
                      }}
                    />
                    <input
                      className="asm-input"
                      placeholder="Metric"
                      value={mod.metric || ''}
                      onChange={(e) => {
                        const items = [...formData.keyDeliverables.items];
                        items[mIdx] = { ...items[mIdx], metric: e.target.value };
                        setFormData({ ...formData, keyDeliverables: { ...formData.keyDeliverables, items } });
                      }}
                    />
                    <button
                      type="button"
                      className="asm-btn-danger"
                      onClick={() => {
                        const items = formData.keyDeliverables.items.filter((_, i) => i !== mIdx);
                        setFormData({ ...formData, keyDeliverables: { ...formData.keyDeliverables, items } });
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <textarea
                    rows="2"
                    className="asm-input"
                    placeholder="Module Description"
                    style={{ marginBottom: 8 }}
                    value={mod.desc || ''}
                    onChange={(e) => {
                      const items = [...formData.keyDeliverables.items];
                      items[mIdx] = { ...items[mIdx], desc: e.target.value };
                      setFormData({ ...formData, keyDeliverables: { ...formData.keyDeliverables, items } });
                    }}
                  />
                  <label style={{ fontSize: '0.78rem', color: '#64748b' }}>Bullets (one per line)</label>
                  <textarea
                    rows="3"
                    className="asm-input"
                    value={(mod.deliverables || []).join('\n')}
                    onChange={(e) => {
                      const items = [...formData.keyDeliverables.items];
                      items[mIdx] = { ...items[mIdx], deliverables: e.target.value.split('\n') };
                      setFormData({ ...formData, keyDeliverables: { ...formData.keyDeliverables, items } });
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {/* TAB 4: TECH, PROCESS & ROI */}
          {activeTab === 'techProcess' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <strong>Technologies, Tools & Platforms</strong>
                  <button type="button" className="asm-btn-secondary" onClick={() => addArrayItem('techStack', { name: '', color: '#1385ac' })}>
                    + Add Tech
                  </button>
                </div>
                <div className="asm-form-grid" style={{ marginBottom: 12 }}>
                  <div className="asm-field">
                    <label>Section Eyebrow</label>
                    <input
                      className="asm-input"
                      value={formData.techStackHeader?.eyebrow || ''}
                      placeholder="e.g. Technologies, Tools & Platforms"
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          techStackHeader: { ...(formData.techStackHeader || {}), eyebrow: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div className="asm-field">
                    <label>Section Title (Optional)</label>
                    <input
                      className="asm-input"
                      value={formData.techStackHeader?.title || ''}
                      placeholder="e.g. Technologies & Platforms"
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          techStackHeader: { ...(formData.techStackHeader || {}), title: e.target.value },
                        })
                      }
                    />
                  </div>
                  <div className="asm-field asm-field--full">
                    <label>Section Subtitle (Optional)</label>
                    <input
                      className="asm-input"
                      value={formData.techStackHeader?.subtitle || ''}
                      placeholder="Optional short description"
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          techStackHeader: { ...(formData.techStackHeader || {}), subtitle: e.target.value },
                        })
                      }
                    />
                  </div>
                </div>
                {(formData.techStack || []).map((t, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: 8, marginBottom: 6, alignItems: 'center' }}>
                    <input className="asm-input" value={t.name} placeholder="Tech Name (e.g. Shopify OS 2.0)" onChange={(e) => updateArrayItem('techStack', idx, 'name', e.target.value)} />
                    <input type="color" value={t.color || '#1385ac'} onChange={(e) => updateArrayItem('techStack', idx, 'color', e.target.value)} />
                    <button type="button" className="asm-btn-danger" onClick={() => removeArrayItem('techStack', idx)}><Trash2 size={14} /></button>
                  </div>
                ))}
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <strong>Delivery Process Steps</strong>
                  <button type="button" className="asm-btn-secondary" onClick={() => addArrayItem('process', { step: '01', title: '', desc: '' })}>
                    + Add Step
                  </button>
                </div>
                {(formData.process || []).map((st, idx) => (
                  <div key={idx} style={{ display: 'grid', gridTemplateColumns: '80px 1fr 2fr auto', gap: 8, marginBottom: 6 }}>
                    <input className="asm-input" value={st.step} onChange={(e) => updateArrayItem('process', idx, 'step', e.target.value)} />
                    <input className="asm-input" value={st.title} placeholder="Step Title" onChange={(e) => updateArrayItem('process', idx, 'title', e.target.value)} />
                    <input className="asm-input" value={st.desc} placeholder="Description" onChange={(e) => updateArrayItem('process', idx, 'desc', e.target.value)} />
                    <button type="button" className="asm-btn-danger" onClick={() => removeArrayItem('process', idx)}><Trash2 size={14} /></button>
                  </div>
                ))}
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <strong>Target ROI / Benefits</strong>
                  <button type="button" className="asm-btn-secondary" onClick={() => addArrayItem('benefits', { value: '', label: '', desc: '' })}>
                    + Add Benefit
                  </button>
                </div>
                {(formData.benefits || []).map((b, idx) => (
                  <div key={idx} style={{ display: 'grid', gridTemplateColumns: '100px 1fr 2fr auto', gap: 8, marginBottom: 6 }}>
                    <input className="asm-input" value={b.value} placeholder="e.g. 95+" onChange={(e) => updateArrayItem('benefits', idx, 'value', e.target.value)} />
                    <input className="asm-input" value={b.label} placeholder="Label" onChange={(e) => updateArrayItem('benefits', idx, 'label', e.target.value)} />
                    <input className="asm-input" value={b.desc} placeholder="Description" onChange={(e) => updateArrayItem('benefits', idx, 'desc', e.target.value)} />
                    <button type="button" className="asm-btn-danger" onClick={() => removeArrayItem('benefits', idx)}><Trash2 size={14} /></button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: GUARANTEES, USE CASES, FAQS & CTA */}
          {activeTab === 'faqsCta' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <strong>Relevant Use Cases</strong>
                  <button type="button" className="asm-btn-secondary" onClick={() => addArrayItem('useCases', { title: '', desc: '' })}>
                    + Add Use Case
                  </button>
                </div>
                {(formData.useCases || []).map((uc, idx) => (
                  <div key={idx} style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: 12, marginBottom: 8 }}>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
                      <input className="asm-input" placeholder="Use Case Title" value={uc.title} onChange={(e) => updateArrayItem('useCases', idx, 'title', e.target.value)} />
                      <button type="button" className="asm-btn-danger" onClick={() => removeArrayItem('useCases', idx)}><Trash2 size={14} /></button>
                    </div>
                    <textarea rows="2" className="asm-input" placeholder="Description" value={uc.desc} onChange={(e) => updateArrayItem('useCases', idx, 'desc', e.target.value)} />
                  </div>
                ))}
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <strong>Why Choose Us (Guarantees)</strong>
                  <button type="button" className="asm-btn-secondary" onClick={() => addArrayItem('guarantees', { icon: 'ShieldCheck', title: '', desc: '' })}>
                    + Add Guarantee
                  </button>
                </div>
                {(formData.guarantees || []).map((g, idx) => (
                  <div key={idx} style={{ display: 'grid', gridTemplateColumns: '120px 1fr 2fr auto', gap: 8, marginBottom: 6 }}>
                    <select className="asm-input" value={g.icon || 'ShieldCheck'} onChange={(e) => updateArrayItem('guarantees', idx, 'icon', e.target.value)}>
                      <option value="ShieldCheck">Shield</option>
                      <option value="Clock">Clock</option>
                      <option value="Lock">Lock</option>
                      <option value="Award">Award</option>
                    </select>
                    <input className="asm-input" placeholder="Title" value={g.title} onChange={(e) => updateArrayItem('guarantees', idx, 'title', e.target.value)} />
                    <input className="asm-input" placeholder="Description" value={g.desc} onChange={(e) => updateArrayItem('guarantees', idx, 'desc', e.target.value)} />
                    <button type="button" className="asm-btn-danger" onClick={() => removeArrayItem('guarantees', idx)}><Trash2 size={14} /></button>
                  </div>
                ))}
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <strong>Service FAQs</strong>
                  <button type="button" className="asm-btn-secondary" onClick={() => addArrayItem('faqs', { q: '', a: '' })}>
                    + Add FAQ
                  </button>
                </div>
                {(formData.faqs || []).map((f, idx) => (
                  <div key={idx} style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: 12, marginBottom: 8 }}>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
                      <input className="asm-input" placeholder="Question" value={f.q} onChange={(e) => updateArrayItem('faqs', idx, 'q', e.target.value)} />
                      <button type="button" className="asm-btn-danger" onClick={() => removeArrayItem('faqs', idx)}><Trash2 size={14} /></button>
                    </div>
                    <textarea rows="2" className="asm-input" placeholder="Answer" value={f.a} onChange={(e) => updateArrayItem('faqs', idx, 'a', e.target.value)} />
                  </div>
                ))}
              </div>

              <div className="asm-form-grid">
                <div className="asm-field asm-field--full">
                  <label>Final CTA Title</label>
                  <input
                    className="asm-input"
                    value={formData.finalCta?.title || ''}
                    onChange={(e) => setFormData({ ...formData, finalCta: { ...formData.finalCta, title: e.target.value } })}
                  />
                </div>
                <div className="asm-field asm-field--full">
                  <label>Final CTA Description</label>
                  <input
                    className="asm-input"
                    value={formData.finalCta?.desc || ''}
                    onChange={(e) => setFormData({ ...formData, finalCta: { ...formData.finalCta, desc: e.target.value } })}
                  />
                </div>
                <div className="asm-field">
                  <label>Final CTA Button Text</label>
                  <input
                    className="asm-input"
                    value={formData.finalCta?.buttonText || ''}
                    onChange={(e) => setFormData({ ...formData, finalCta: { ...formData.finalCta, buttonText: e.target.value } })}
                  />
                </div>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

import React, { useEffect, useMemo, useState } from 'react';
import {
  Save,
  UploadCloud,
  Sparkles,
  Calendar,
  CheckCircle,
  AlertCircle,
  Trash2,
  Eye,
  Film,
  Image as ImageIcon,
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import { festiveApi } from '../../api';
import { resolveFestiveState } from '../../components/FestiveTheme';
import '../styles/AdminServicesManager.css';

const DEFAULT_FORM = {
  mode: 'auto',
  preset: 'christmas',
  startDate: '',
  endDate: '',
  ornamentsImg: '/festive/christmas-ornaments.png',
  heroSleighImg: '/festive/santa-sleigh-gifts.png',
  navbarVideoSrc: '',
  heroVideoSrc: '',
  topLineEnabled: true,
  navbarDecorEnabled: true,
  heroRunnerEnabled: true,
  footerRunnerEnabled: true,
  particlesEnabled: true,
  heroPagesOnly: false,
  runnerPages: ['all'],
  topLineGradient: '',
  particleSymbols: ['❄', '❅', '✦'],
  particleColors: ['#bae6fd', '#e0f2fe', '#fde68a'],
};

export default function AdminFestiveManager() {
  const [formData, setFormData] = useState(DEFAULT_FORM);
  const [availablePages, setAvailablePages] = useState([
    { key: 'home', label: 'Home Page' },
    { key: 'services', label: 'Services Listing' },
    { key: 'service-detail', label: 'Service & Sub-Service Pages' },
    { key: 'about', label: 'About Us' },
    { key: 'portfolio', label: 'Portfolio & Case Studies' },
    { key: 'news', label: 'News & Blog Articles' },
    { key: 'contact', label: 'Contact Us' },
    { key: 'faq', label: 'FAQ Page' },
    { key: 'legal', label: 'Terms & Privacy' },
  ]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const showNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 3500);
  };

  useEffect(() => {
    let mounted = true;
    const loadConfig = async () => {
      setLoading(true);
      try {
        const res = await festiveApi.getAdminFestive();
        if (mounted && res?.success && res?.data?.festive) {
          setFormData({ ...DEFAULT_FORM, ...res.data.festive });
          if (Array.isArray(res.data.availablePages) && res.data.availablePages.length > 0) {
            setAvailablePages(res.data.availablePages);
          }
        }
      } catch (err) {
        if (mounted) setError(err.message || 'Failed to load festive settings.');
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadConfig();
    return () => {
      mounted = false;
    };
  }, []);

  const liveStatus = useMemo(() => Boolean(resolveFestiveState(formData)), [formData]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (
      formData.mode === 'scheduled' &&
      formData.startDate &&
      formData.endDate &&
      formData.startDate > formData.endDate
    ) {
      setError('End Date must be on or after Start Date.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const res = await festiveApi.updateAdminFestive(formData);
      if (res?.success && res?.data?.festive) {
        setFormData({ ...DEFAULT_FORM, ...res.data.festive });
        showNotice('Festive theme settings saved & published!');
      } else {
        throw new Error(res?.message || 'Failed to save festive settings.');
      }
    } catch (err) {
      setError(err.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async (field, file) => {
    if (!file) return;
    setUploadingField(field);
    setError('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await festiveApi.uploadMedia(fd);
      if (res?.success && res?.data?.url) {
        setFormData((prev) => ({ ...prev, [field]: res.data.url }));
        showNotice('Media uploaded! Click "Save Settings" to publish.');
      } else {
        throw new Error(res?.message || 'Upload failed.');
      }
    } catch (err) {
      setError(err.message || 'Upload failed.');
    } finally {
      setUploadingField('');
    }
  };

  const applyPreset = (presetId) => {
    if (presetId === 'new-year') {
      setFormData((prev) => ({
        ...prev,
        preset: 'new-year',
        particleSymbols: ['✦', '✧', '•'],
        particleColors: ['#fde047', '#93c5fd', '#c4b5fd'],
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        preset: 'christmas',
        particleSymbols: ['❄', '❅', '✦'],
        particleColors: ['#bae6fd', '#e0f2fe', '#fde68a'],
      }));
    }
  };

  return (
    <AdminLayout activeTab="festive">
      <div className="asm-container" style={{ maxWidth: 1120, margin: '0 auto', padding: '24px' }}>
        {/* Header Bar */}
        <div
          className="asm-card"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 16,
            marginBottom: 20,
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Sparkles size={22} color="#1385ac" />
              <h1 style={{ margin: 0, fontSize: '1.35rem', color: '#20285b', fontWeight: 700 }}>
                Festive &amp; Seasonal Theme Manager
              </h1>
              <span
                style={{
                  padding: '4px 10px',
                  borderRadius: 999,
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  background: liveStatus ? '#dcfce7' : '#f1f5f9',
                  color: liveStatus ? '#166534' : '#475569',
                }}
              >
                {liveStatus ? '● Currently Active on Site' : '○ Currently Inactive'}
              </span>
            </div>
            <p style={{ margin: '6px 0 0', fontSize: '0.88rem', color: '#64748b' }}>
              Control festive animations, schedule exact Start &amp; End dates, and upload custom images or videos.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="asm-btn-secondary"
              style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <Eye size={15} /> Preview Site
            </a>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || loading}
              className="asm-btn-primary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <Save size={16} />
              <span>{saving ? 'Saving...' : 'Save Settings'}</span>
            </button>
          </div>
        </div>

        {notice && (
          <div
            style={{
              background: '#ecfdf5',
              border: '1px solid #a7f3d0',
              color: '#065f46',
              padding: '12px 16px',
              borderRadius: 12,
              marginBottom: 16,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontWeight: 600,
              fontSize: '0.9rem',
            }}
          >
            <CheckCircle size={18} /> {notice}
          </div>
        )}

        {error && (
          <div
            style={{
              background: '#fef2f2',
              border: '1px solid #fecaca',
              color: '#991b1b',
              padding: '12px 16px',
              borderRadius: 12,
              marginBottom: 16,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontWeight: 600,
              fontSize: '0.9rem',
            }}
          >
            <AlertCircle size={18} /> {error}
          </div>
        )}

        {loading ? (
          <div className="asm-card" style={{ textAlign: 'center', padding: 48, color: '#64748b' }}>
            Loading festive configuration...
          </div>
        ) : (
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* 1. Schedule & Activation Control */}
            <div className="asm-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <Calendar size={18} color="#1385ac" />
                <h2 style={{ margin: 0, fontSize: '1.05rem', color: '#20285b' }}>
                  Activation Mode &amp; Date Schedule
                </h2>
              </div>

              <div className="asm-form-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
                <div className="asm-field">
                  <label>Activation Mode</label>
                  <select
                    className="asm-input"
                    value={formData.mode}
                    onChange={(e) => setFormData({ ...formData, mode: e.target.value })}
                  >
                    <option value="auto">Auto (Built-in Seasonal Dates or Custom Range)</option>
                    <option value="scheduled">Scheduled (Active Only Between Start &amp; End Date)</option>
                    <option value="always_on">Always On (Force Active Now)</option>
                    <option value="off">Off (Disabled Completely)</option>
                  </select>
                </div>

                <div className="asm-field">
                  <label>Theme Preset</label>
                  <select
                    className="asm-input"
                    value={formData.preset}
                    onChange={(e) => applyPreset(e.target.value)}
                  >
                    <option value="christmas">Christmas (Red / Gold / Green + Snow)</option>
                    <option value="new-year">New Year (Blue / Purple / Gold + Sparkles)</option>
                    <option value="custom">Custom Colors &amp; Symbols</option>
                  </select>
                </div>

                <div className="asm-field">
                  <label>Start Date (Optional / Scheduled)</label>
                  <input
                    type="date"
                    className="asm-input"
                    value={formData.startDate || ''}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  />
                </div>

                <div className="asm-field">
                  <label>End Date (Auto Turn-Off After This Date)</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      type="date"
                      className="asm-input"
                      value={formData.endDate || ''}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    />
                    {(formData.startDate || formData.endDate) && (
                      <button
                        type="button"
                        className="asm-btn-secondary"
                        onClick={() => setFormData({ ...formData, startDate: '', endDate: '' })}
                        title="Clear dates"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Media Uploads (Images & Videos) */}
            <div className="asm-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <ImageIcon size={18} color="#1385ac" />
                <h2 style={{ margin: 0, fontSize: '1.05rem', color: '#20285b' }}>
                  Festive Images &amp; Optional Video Loops
                </h2>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 18 }}>
                {[
                  {
                    key: 'ornamentsImg',
                    label: 'Navbar Ornaments Image (PNG/WebP/SVG)',
                    accept: 'image/*',
                    isVideo: false,
                  },
                  {
                    key: 'heroSleighImg',
                    label: 'Hero Santa Sleigh Image (PNG/WebP/SVG)',
                    accept: 'image/*',
                    isVideo: false,
                  },
                  {
                    key: 'navbarVideoSrc',
                    label: 'Navbar Video Override (Optional MP4/WebM)',
                    accept: 'video/mp4,video/webm,video/quicktime',
                    isVideo: true,
                  },
                  {
                    key: 'heroVideoSrc',
                    label: 'Hero Sleigh Video Override (Optional MP4/WebM)',
                    accept: 'video/mp4,video/webm,video/quicktime',
                    isVideo: true,
                  },
                ].map((item) => (
                  <div
                    key={item.key}
                    style={{
                      border: '1px solid #e2e8f0',
                      borderRadius: 12,
                      padding: 14,
                      background: '#f8fafc',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <strong style={{ fontSize: '0.88rem', color: '#20285b', display: 'flex', alignItems: 'center', gap: 6 }}>
                      {item.isVideo ? <Film size={15} color="#1385ac" /> : <ImageIcon size={15} color="#1385ac" />}
                      {item.label}
                    </strong>

                    <div style={{ display: 'flex', gap: 8 }}>
                      <input
                        className="asm-input"
                        value={formData[item.key] || ''}
                        placeholder="/uploads/festive/... or https://..."
                        onChange={(e) => setFormData({ ...formData, [item.key]: e.target.value })}
                      />
                      {formData[item.key] && (
                        <button
                          type="button"
                          className="asm-btn-danger"
                          onClick={() => setFormData({ ...formData, [item.key]: '' })}
                          title="Remove media"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>

                    <label
                      className="asm-btn-secondary"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                        cursor: 'pointer',
                        width: 'fit-content',
                      }}
                    >
                      <UploadCloud size={15} />
                      <span>{uploadingField === item.key ? 'Uploading...' : 'Upload File'}</span>
                      <input
                        type="file"
                        accept={item.accept}
                        hidden
                        onChange={(e) => handleUpload(item.key, e.target.files?.[0])}
                      />
                    </label>

                    {formData[item.key] && (
                      <div
                        style={{
                          marginTop: 4,
                          background: '#0b1021',
                          borderRadius: 8,
                          padding: 10,
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          minHeight: 74,
                        }}
                      >
                        {item.isVideo ? (
                          <video
                            src={formData[item.key]}
                            autoPlay
                            loop
                            muted
                            playsInline
                            style={{ maxHeight: 70, maxWidth: '100%' }}
                          />
                        ) : (
                          <img
                            src={formData[item.key]}
                            alt={item.label}
                            style={{ maxHeight: 70, maxWidth: '100%', objectFit: 'contain' }}
                          />
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Layer Toggles & Particle Styling */}
            <div className="asm-card">
              <h2 style={{ margin: '0 0 14px', fontSize: '1.05rem', color: '#20285b' }}>
                Layer Controls &amp; Snowfall Styling
              </h2>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginBottom: 18 }}>
                {[
                  { key: 'topLineEnabled', label: 'Show Top Shimmer Line' },
                  { key: 'navbarDecorEnabled', label: 'Show Navbar Ornaments / Video' },
                  { key: 'heroRunnerEnabled', label: 'Show Top Santa Sleigh / Video Runner' },
                  { key: 'footerRunnerEnabled', label: 'Show Footer Diagonal Santa Sleigh' },
                  { key: 'particlesEnabled', label: 'Show Falling Snow / Sparkles' },
                ].map((toggle) => (
                  <label
                    key={toggle.key}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '10px 12px',
                      borderRadius: 10,
                      border: '1px solid #e2e8f0',
                      background: '#fff',
                      cursor: 'pointer',
                      fontSize: '0.88rem',
                      fontWeight: 600,
                      color: '#20285b',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(formData[toggle.key])}
                      onChange={(e) => setFormData({ ...formData, [toggle.key]: e.target.checked })}
                    />
                    <span>{toggle.label}</span>
                  </label>
                ))}
              </div>

              <div style={{ marginBottom: 18, padding: 14, borderRadius: 12, border: '1px solid #e2e8f0', background: '#f8fafc' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                  <div>
                    <strong style={{ fontSize: '0.92rem', color: '#20285b' }}>
                      Pages Where Santa Sleigh Appears
                    </strong>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                      Choose "All Public Pages" or select specific pages below.
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className={(formData.runnerPages || []).includes('all') ? 'asm-btn-primary' : 'asm-btn-secondary'}
                      onClick={() => setFormData({ ...formData, runnerPages: ['all'], heroPagesOnly: false })}
                    >
                      All Pages
                    </button>
                    <button
                      type="button"
                      className={!(formData.runnerPages || []).includes('all') ? 'asm-btn-primary' : 'asm-btn-secondary'}
                      onClick={() =>
                        setFormData({
                          ...formData,
                          heroPagesOnly: false,
                          runnerPages: (formData.runnerPages || []).includes('all')
                            ? availablePages.map((p) => p.key)
                            : formData.runnerPages,
                        })
                      }
                    >
                      Custom Pages
                    </button>
                  </div>
                </div>

                {!(formData.runnerPages || []).includes('all') && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 10 }}>
                    {availablePages.map((page) => {
                      const checked = (formData.runnerPages || []).includes(page.key);
                      return (
                        <label
                          key={page.key}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            padding: '8px 12px',
                            borderRadius: 8,
                            border: checked ? '1px solid #1385ac' : '1px solid #e2e8f0',
                            background: checked ? '#ecfeff' : '#fff',
                            cursor: 'pointer',
                            fontSize: '0.84rem',
                            fontWeight: 600,
                            color: '#20285b',
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              const current = (formData.runnerPages || []).filter((k) => k !== 'all');
                              const next = e.target.checked
                                ? [...new Set([...current, page.key])]
                                : current.filter((k) => k !== page.key);
                              setFormData({ ...formData, runnerPages: next, heroPagesOnly: false });
                            }}
                          />
                          <span>{page.label}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
                <div className="asm-field">
                  <label>Particle Symbols (comma separated)</label>
                  <input
                    className="asm-input"
                    value={(formData.particleSymbols || []).join(', ')}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        particleSymbols: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                </div>
                <div className="asm-field">
                  <label>Particle Colors (comma separated hex)</label>
                  <input
                    className="asm-input"
                    value={(formData.particleColors || []).join(', ')}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        particleColors: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                </div>
                <div className="asm-field">
                  <label>Custom Top Line CSS Gradient (Optional)</label>
                  <input
                    className="asm-input"
                    placeholder="linear-gradient(90deg, #b91c1c, #15803d, #eab308)"
                    value={formData.topLineGradient || ''}
                    onChange={(e) => setFormData({ ...formData, topLineGradient: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </AdminLayout>
  );
}

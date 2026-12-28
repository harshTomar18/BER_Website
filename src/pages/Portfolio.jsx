import React, { useState, useMemo, useEffect } from 'react';
import { Search, X, SlidersHorizontal, ExternalLink } from 'lucide-react';
import PageBanner from '../components/PageBanner';
import FaqSection from '../sections/FaqSection';
import CtaBand from '../sections/CtaBand';
import { portfolioCategories, portfolioProjects } from '../data/portfolioData';
import { portfolioApi } from '../api';
import './Portfolio.css';

const PORTFOLIO_CACHE_KEY = 'ber_db_portfolio_v1';

const readCachedPortfolio = () => {
  try {
    const raw = localStorage.getItem(PORTFOLIO_CACHE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
};

export default function Portfolio() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [projectsList, setProjectsList] = useState(() => readCachedPortfolio() || []);
  const [loading, setLoading] = useState(() => !readCachedPortfolio());

  // Fetch dynamic projects from API on mount (renders cached DB data immediately, no fallback flash)
  useEffect(() => {
    let isMounted = true;
    portfolioApi
      .getPublicPortfolio()
      .then((res) => {
        if (
          isMounted &&
          res?.success &&
          Array.isArray(res?.data?.projects)
        ) {
          setProjectsList(res.data.projects);
          try {
            localStorage.setItem(PORTFOLIO_CACHE_KEY, JSON.stringify(res.data.projects));
          } catch {}
        }
      })
      .catch((err) => {
        console.warn('[Portfolio] Notice loading dynamic projects:', err?.message || err);
        if (isMounted) {
          setProjectsList((prev) => (prev.length > 0 ? prev : portfolioProjects));
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Filter projects by active category and search query
  const filteredProjects = useMemo(() => {
    return projectsList.filter((p) => {
      const matchesCategory = activeCategory === 'all' || p.category === activeCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        (p.title && p.title.toLowerCase().includes(q)) ||
        (p.client && p.client.toLowerCase().includes(q)) ||
        (p.industry && p.industry.toLowerCase().includes(q)) ||
        (p.categoryLabel && p.categoryLabel.toLowerCase().includes(q)) ||
        (Array.isArray(p.techStack) && p.techStack.some((t) => t.name.toLowerCase().includes(q)));

      return matchesCategory && matchesSearch;
    });
  }, [projectsList, activeCategory, searchQuery]);

  return (
    <>
      <PageBanner
        title="Showcase"
        crumbs={[
          { label: 'Showcase' }
        ]}
      />

      <div className="portfolio-page-wrap">
        {/* Atmospheric Ambient Glows */}
        <div className="portfolio-bg-glow portfolio-bg-glow--top"></div>
        <div className="portfolio-bg-glow portfolio-bg-glow--bottom"></div>

        <div className="container portfolio-container">
          {/* Clean Showcase Heading */}
          <div className="portfolio-header">
            <h1 className="portfolio-heading">
              Work <span className="portfolio-heading-accent">Showcase</span>
            </h1>
          </div>




          {/* Results Meta info when filtering */}
          {(activeCategory !== 'all' || searchQuery) && (
            <div className="portfolio-results-meta">
              <span className="portfolio-results-text">
                Showing <strong>{filteredProjects.length}</strong> {filteredProjects.length === 1 ? 'project' : 'projects'}
                {activeCategory !== 'all' && ` in ${portfolioCategories.find((c) => c.id === activeCategory)?.label}`}
                {searchQuery && ` matching "${searchQuery}"`}
              </span>
              <button
                type="button"
                className="portfolio-reset-btn"
                onClick={() => {
                  setActiveCategory('all');
                  setSearchQuery('');
                }}
              >
                Reset Filters
              </button>
            </div>
          )}

          {/* =====================================================
              CLEAN VISUAL-FIRST SHOWCASE GRID
              Pure Artwork, Zero Badges, No Arrows, No Popups
              ===================================================== */}
          {loading ? (
            <div className="portfolio-showcase-grid" aria-busy="true" aria-label="Loading portfolio projects">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="portfolio-showcase-card portfolio-skeleton-card">
                  <div className="portfolio-card-artwork portfolio-skeleton-shimmer" />
                  <div className="portfolio-card-info">
                    <div className="portfolio-card-meta-line">
                      <span className="portfolio-skeleton-line portfolio-skeleton-shimmer" style={{ width: '42%', height: 12 }} />
                      <span className="portfolio-skeleton-line portfolio-skeleton-shimmer" style={{ width: '28%', height: 20, borderRadius: 999 }} />
                    </div>
                    <span className="portfolio-skeleton-line portfolio-skeleton-shimmer" style={{ width: '82%', height: 18, marginTop: 4 }} />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="portfolio-empty-state">
              <div className="portfolio-empty-icon">
                <SlidersHorizontal size={36} />
              </div>
              <h3 className="portfolio-empty-title">No projects found</h3>
              <p className="portfolio-empty-desc">
                Try searching for another keyword or switch category to view all projects.
              </p>
              <button
                type="button"
                className="portfolio-empty-btn"
                onClick={() => {
                  setActiveCategory('all');
                  setSearchQuery('');
                }}
              >
                View All Work
              </button>
            </div>
          ) : (
            <div className="portfolio-showcase-grid">
              {filteredProjects.map((project) => {
                const cardKey = project._id || project.id;
                const hasLink = Boolean(project.liveUrl);

                const cardInner = (
                  <>
                    {/* Clean Artwork Image Box */}
                    <div className="portfolio-card-artwork">
                      <img
                        src={project.image}
                        alt={project.title}
                        className="portfolio-card-img"
                        loading="lazy"
                        decoding="async"
                      />
                      {hasLink && (
                        <div className="portfolio-card-link-badge">
                          <ExternalLink size={12} />
                          <span>Visit Live</span>
                        </div>
                      )}
                    </div>

                    {/* Clean Card Information: Client Brand, Category, & Title */}
                    <div className="portfolio-card-info">
                      <div className="portfolio-card-meta-line">
                        <span className="portfolio-card-client-brand" title={project.client || ''}>
                          {project.client || project.categoryLabel || 'BER Showcase'}
                        </span>
                        <span className="portfolio-card-cat-tag">
                          {project.categoryLabel || project.category}
                        </span>
                      </div>

                      <h3 className="portfolio-card-title" title={project.title}>{project.title}</h3>
                    </div>
                  </>
                );

                return hasLink ? (
                  <a
                    key={cardKey}
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="portfolio-showcase-card portfolio-showcase-card--clickable"
                    title={`Open ${project.title}`}
                  >
                    {cardInner}
                  </a>
                ) : (
                  <div key={cardKey} className="portfolio-showcase-card">
                    {cardInner}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Frequently Asked Questions */}
      <FaqSection page="portfolio" title="Frequently Asked Questions About Our Projects & Delivery" />

      {/* Brand High-Conversion CTA Band */}
      <CtaBand />
    </>
  );
}

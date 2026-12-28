import React, { lazy, Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import ConsultModal from './components/ConsultModal';
import FloatingButtons from './components/FloatingButtons';
import ScrollToTop from './components/ScrollToTop';
import SeoHeadManager from './components/SeoHeadManager';
import TrackingScriptManager from './components/TrackingScriptManager';
import SmoothScroll from './components/SmoothScroll';
import GsapScrollManager from './components/GsapScrollManager';
import FestiveTheme from './components/FestiveTheme';
import PageBarReveal from './components/PageBarReveal';
import SalePromoPopup from './components/SalePromoPopup';
import './pages/HomeCliffTheme.css';
import Home from './pages/Home';

// Lazy-Loaded Public Pages for Maximum Performance & Sub-Second FCP
const About = lazy(() => import('./pages/About'));
const Services = lazy(() => import('./pages/Services'));
const ServiceDetail = lazy(() => import('./pages/ServiceDetail'));
const Industries = lazy(() => import('./pages/Industries'));
const IndustryDetail = lazy(() => import('./pages/IndustryDetail'));
const Portfolio = lazy(() => import('./pages/Portfolio'));
const News = lazy(() => import('./pages/News'));
const NewsDetail = lazy(() => import('./pages/NewsDetail'));
const Contact = lazy(() => import('./pages/Contact'));
const FAQ = lazy(() => import('./pages/FAQ'));
const Terms = lazy(() => import('./pages/Legal').then((m) => ({ default: m.Terms })));
const Privacy = lazy(() => import('./pages/Legal').then((m) => ({ default: m.Privacy })));
const NotFound = lazy(() => import('./pages/NotFound'));

// Lazy-Loaded Admin Module (Completely isolated from public bundle)
import { AdminAuthProvider } from './admin/context/AdminAuthContext';
const ProtectedRoute = lazy(() => import('./admin/components/ProtectedRoute'));
const AdminLogin = lazy(() => import('./admin/pages/AdminLogin'));
const AdminDashboard = lazy(() => import('./admin/pages/AdminDashboard'));
const AdminInquiries = lazy(() => import('./admin/pages/AdminInquiries'));
const AdminBlogList = lazy(() => import('./admin/pages/AdminBlogList'));
const AdminBlogEditor = lazy(() => import('./admin/pages/AdminBlogEditor'));
const AdminCategories = lazy(() => import('./admin/pages/AdminCategories'));
const AdminHeroManager = lazy(() => import('./admin/pages/AdminHeroManager'));
const AdminAboutManager = lazy(() => import('./admin/pages/AdminAboutManager'));
const AdminServicesManager = lazy(() => import('./admin/pages/AdminServicesManager'));
const AdminShowcaseManager = lazy(() => import('./admin/pages/AdminShowcaseManager'));
const AdminPortfolioManager = lazy(() => import('./admin/pages/AdminPortfolioManager'));
const AdminFaqManager = lazy(() => import('./admin/pages/AdminFaqManager'));
const AdminSeoManager = lazy(() => import('./admin/pages/AdminSeoManager'));
const AdminScriptManager = lazy(() => import('./admin/pages/AdminScriptManager'));
const AdminFestiveManager = lazy(() => import('./admin/pages/AdminFestiveManager'));
const AdminUsersManager = lazy(() => import('./admin/pages/AdminUsersManager'));

const PageLoader = () => (
  <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <div style={{
      width: '36px',
      height: '36px',
      border: '3px solid rgba(26, 127, 164, 0.2)',
      borderTopColor: '#1A7FA4',
      borderRadius: '50%',
      animation: 'faqSpin 0.7s linear infinite'
    }}></div>
  </div>
);

export default function App() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <AdminAuthProvider>
      <ScrollToTop />
      <SeoHeadManager />
      <TrackingScriptManager />
      <SmoothScroll />
      <GsapScrollManager />
      {!isAdminRoute && <PageBarReveal />}
      {!isAdminRoute && <FestiveTheme />}
      {!isAdminRoute && <SalePromoPopup />}
      {!isAdminRoute && (
        <div className="public-cliff-header">
          <Header />
        </div>
      )}
      <main className={isAdminRoute ? 'admin-main-wrap' : 'public-cliff-theme'}>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* Public Website Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/about-us" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/services/:slug" element={<ServiceDetail />} />
            <Route path="/services/:slug/:subSlug" element={<ServiceDetail />} />
            <Route path="/services-we-provide" element={<Services />} />
            <Route path="/services-we-provide/:slug" element={<ServiceDetail />} />
            <Route path="/services-we-provide/:slug/:subSlug" element={<ServiceDetail />} />
            <Route path="/industries" element={<Industries />} />
            <Route path="/industries/:slug" element={<IndustryDetail />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/case-studies" element={<Portfolio />} />

            {/* Universal Dynamic Blog Routes (Both /news-and-article and /blog supported) */}
            <Route path="/news-and-article" element={<News />} />
            <Route path="/news-and-article/:slug" element={<NewsDetail />} />
            <Route path="/blog" element={<News />} />
            <Route path="/blog/:slug" element={<NewsDetail />} />

            <Route path="/contact-us" element={<Contact />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/terms-conditions" element={<Terms />} />
            <Route path="/terms-and-conditions" element={<Terms />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy-policy" element={<Privacy />} />
            <Route path="/privacy" element={<Privacy />} />

            {/* Dedicated Admin Portal Routes */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute requiredPermission="overview">
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute requiredPermission="overview">
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/inquiries"
              element={
                <ProtectedRoute requiredPermission="leads">
                  <AdminInquiries />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/blogs"
              element={
                <ProtectedRoute requiredPermission="blogs">
                  <AdminBlogList />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/blogs/new"
              element={
                <ProtectedRoute requiredPermission="blogs">
                  <AdminBlogEditor />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/blogs/edit/:id"
              element={
                <ProtectedRoute requiredPermission="blogs">
                  <AdminBlogEditor />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/categories"
              element={
                <ProtectedRoute requiredPermission="categories">
                  <AdminCategories />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/hero"
              element={
                <ProtectedRoute requiredPermission="hero">
                  <AdminHeroManager />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/about"
              element={
                <ProtectedRoute requiredPermission="about">
                  <AdminAboutManager />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/services"
              element={
                <ProtectedRoute requiredPermission="services">
                  <AdminServicesManager />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/showcase"
              element={
                <ProtectedRoute requiredPermission="showcase">
                  <AdminShowcaseManager />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/portfolio"
              element={
                <ProtectedRoute requiredPermission="portfolio">
                  <AdminPortfolioManager />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/faqs"
              element={
                <ProtectedRoute requiredPermission="faqs">
                  <AdminFaqManager />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/seo"
              element={
                <ProtectedRoute requiredPermission={['seo', 'sitemap']}>
                  <AdminSeoManager />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/seo/scripts"
              element={
                <ProtectedRoute requiredPermission="scripts">
                  <AdminScriptManager />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/festive"
              element={
                <ProtectedRoute requiredPermission="festive">
                  <AdminFestiveManager />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/scripts"
              element={
                <ProtectedRoute requiredPermission="scripts">
                  <AdminScriptManager />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute requiredPermission="users">
                  <AdminUsersManager />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      {!isAdminRoute && (
        <div className="public-cliff-footer">
          <Footer />
        </div>
      )}
      {!isAdminRoute && <ConsultModal />}
      {!isAdminRoute && <FloatingButtons />}
    </AdminAuthProvider>
  );
}

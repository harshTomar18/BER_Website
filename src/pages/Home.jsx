import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import Hero from '../sections/Hero';
import './HomeCliffTheme.css';

const ServicesSection = lazy(() => import('../sections/ServicesSection'));
const AboutSection = lazy(() => import('../sections/AboutSection'));
const LandingWorkflow = lazy(() => import('../sections/LandingWorkflow'));
const TechSlider = lazy(() => import('../sections/TechSlider'));
const LandingIndustries = lazy(() => import('../sections/LandingIndustries'));
const NextGen = lazy(() => import('../sections/NextGen'));
const Testimonials = lazy(() => import('../sections/Testimonials'));
const LandingEngagement = lazy(() => import('../sections/LandingEngagement'));
const NewsSection = lazy(() => import('../sections/NewsSection'));
const Clients = lazy(() => import('../sections/Clients'));
const FaqSection = lazy(() => import('../sections/FaqSection'));
const ContactSection = lazy(() => import('../sections/ContactSection'));

const SectionFallback = ({ height = 380 }) => (
  <div style={{ minHeight: `${height}px` }} aria-hidden="true" />
);

/**
 * LazySection - Defers chunk fetch, React hydration, and API calls for below-the-fold
 * sections until the user scrolls within 450px of them, slashing initial TBT to near zero.
 */
function LazySection({ height = 420, children }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '450px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div ref={ref} style={visible ? undefined : { minHeight: `${height}px` }}>
      {visible ? <Suspense fallback={<SectionFallback height={height} />}>{children}</Suspense> : null}
    </div>
  );
}

export default function Home() {
  return (
    <div className="ber-cliff-landing">
      <Hero />
      <LazySection height={520}>
        <ServicesSection isLanding={true} />
      </LazySection>
      <LazySection height={620}>
        <AboutSection />
      </LazySection>
      <LazySection height={480}>
        <LandingWorkflow />
      </LazySection>
      <LazySection height={280}>
        <TechSlider />
      </LazySection>
      <LazySection height={520}>
        <LandingIndustries />
      </LazySection>
      <LazySection height={420}>
        <NextGen />
      </LazySection>
      <LazySection height={480}>
        <Testimonials />
      </LazySection>
      <LazySection height={520}>
        <LandingEngagement />
      </LazySection>
      <LazySection height={500}>
        <NewsSection />
      </LazySection>
      <LazySection height={240}>
        <Clients />
      </LazySection>
      <LazySection height={420}>
        <FaqSection page="home" isLanding={true} limit={4} />
      </LazySection>
      <LazySection height={620}>
        <ContactSection />
      </LazySection>
    </div>
  );
}

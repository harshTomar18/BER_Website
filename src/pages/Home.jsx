import React, { lazy, Suspense } from 'react';
import Hero from '../sections/Hero';

const ServicesSection = lazy(() => import('../sections/ServicesSection'));
const AboutSection = lazy(() => import('../sections/AboutSection'));
const TechSlider = lazy(() => import('../sections/TechSlider'));
const NextGen = lazy(() => import('../sections/NextGen'));
const Testimonials = lazy(() => import('../sections/Testimonials'));
const NewsSection = lazy(() => import('../sections/NewsSection'));
const Clients = lazy(() => import('../sections/Clients'));
const FaqSection = lazy(() => import('../sections/FaqSection'));
const ContactSection = lazy(() => import('../sections/ContactSection'));

const SectionFallback = ({ height = 380 }) => (
  <div style={{ minHeight: `${height}px` }} aria-hidden="true" />
);

export default function Home() {
  return (
    <>
      <Hero />
      <Suspense fallback={<SectionFallback height={520} />}>
        <ServicesSection isLanding={true} />
      </Suspense>
      <Suspense fallback={<SectionFallback height={620} />}>
        <AboutSection />
      </Suspense>
      <Suspense fallback={<SectionFallback height={280} />}>
        <TechSlider />
      </Suspense>
      <Suspense fallback={<SectionFallback height={420} />}>
        <NextGen />
      </Suspense>
      <Suspense fallback={<SectionFallback height={480} />}>
        <Testimonials />
      </Suspense>
      <Suspense fallback={<SectionFallback height={500} />}>
        <NewsSection />
      </Suspense>
      <Suspense fallback={<SectionFallback height={240} />}>
        <Clients />
      </Suspense>
      <Suspense fallback={<SectionFallback height={420} />}>
        <FaqSection page="home" isLanding={true} limit={1} />
      </Suspense>
      <Suspense fallback={<SectionFallback height={620} />}>
        <ContactSection />
      </Suspense>
    </>
  );
}

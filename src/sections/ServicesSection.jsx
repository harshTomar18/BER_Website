import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Autoplay,
  EffectCoverflow,
} from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/effect-coverflow';

import SectionHeading from '../components/SectionHeading';
import { homeServices } from '../config/siteConfig';
import { serviceApi } from '../api';
import { MAIN_SERVICE_IMAGE_MAP, resolveMainServiceImage } from '../utils/serviceImageMap';
import './ServicesSection.css';

/**
 * ServicesSection - 3D Coverflow Smooth Auto Carousel
 * Matching Skiper49 / Carousel_003 3D Layout
 * 100% Dynamic from MongoDB Atlas via serviceApi
 * Non-Stop Continuous Auto-Motion with zero freezing or random stops
 */
export default function ServicesSection({
  showHeading = true,
  showButton = true,
  isLanding = true,
}) {
  const navigate = useNavigate();
  const [servicesList, setServicesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const swiperInstanceRef = useRef(null);
  const sectionRef = useRef(null);
  const isSectionVisibleRef = useRef(true);

  // Fetch dynamic services from database
  useEffect(() => {
    let isMounted = true;
    const fetchServices = async () => {
      try {
        const res = await serviceApi.getPublicServices();
        if (isMounted && res?.success && Array.isArray(res?.data?.services)) {
          setServicesList(res.data.services);
        }
      } catch (err) {
        console.error('Failed to load services for coverflow carousel:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchServices();
    return () => {
      isMounted = false;
    };
  }, []);

  // Guarantee autoplay runs smoothly when in view, and pauses when offscreen to preserve CPU/GPU
  useEffect(() => {
    const handleResume = () => {
      const swiper = swiperInstanceRef.current;
      if (isSectionVisibleRef.current && swiper && !swiper.destroyed && swiper.autoplay) {
        if (!swiper.autoplay.running) {
          swiper.autoplay.start();
        }
      }
    };

    window.addEventListener('focus', handleResume);
    document.addEventListener('visibilitychange', handleResume);

    // IntersectionObserver: automatically pauses autoplay when scrolled outside viewport
    let observer = null;
    if (typeof IntersectionObserver !== 'undefined' && sectionRef.current) {
      observer = new IntersectionObserver(
        ([entry]) => {
          isSectionVisibleRef.current = entry.isIntersecting;
          const swiper = swiperInstanceRef.current;
          if (swiper && !swiper.destroyed && swiper.autoplay) {
            if (entry.isIntersecting) {
              if (!swiper.autoplay.running) swiper.autoplay.start();
            } else {
              if (swiper.autoplay.running) swiper.autoplay.stop();
            }
          }
        },
        { threshold: 0.05 }
      );
      observer.observe(sectionRef.current);
    }

    // Watchdog to ensure continuous infinite auto-scrolling never stalls while visible
    const watchdog = setInterval(() => {
      if (!isSectionVisibleRef.current) return;
      const swiper = swiperInstanceRef.current;
      if (swiper && !swiper.destroyed && swiper.autoplay) {
        if (!swiper.autoplay.running) {
          swiper.autoplay.start();
        }
      }
    }, 1200);

    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener('focus', handleResume);
      document.removeEventListener('visibilitychange', handleResume);
      clearInterval(watchdog);
    };
  }, []);

  const galleryItems = useMemo(() => {
    return servicesList.map((s) => ({
      _id: s._id || s.slug,
      image: resolveMainServiceImage(s),
      fallbackImage: MAIN_SERVICE_IMAGE_MAP[s.slug] || '/images/services/cards/website-designing-development.jpg',
      text: s.galleryLabel || s.title || '',
      slug: s.slug || '',
      title: s.title || '',
      short: s.short || '',
    })).filter((item) => item.image || item.title);
  }, [servicesList]);

  // Ensure plenty of slides for seamless continuous loop motion (min 16 slides)
  const displaySlides = useMemo(() => {
    if (galleryItems.length === 0) return [];
    let repeated = [...galleryItems];
    while (repeated.length < 16) {
      repeated = [...repeated, ...galleryItems];
    }
    return repeated;
  }, [galleryItems]);

  const handleItemClick = (slug) => {
    if (slug) {
      navigate(`/services-we-provide/${slug}`);
    }
  };

  return (
    <section ref={sectionRef} className={`section svc-section ${isLanding ? 'svc-section--landing' : ''}`}>
      <div className="container">
        {showHeading && (
          <div className="svc-header-wrap">
            <SectionHeading {...homeServices} />
          </div>
        )}

        {/* 3D Coverflow Smooth Auto Carousel (No Dots, No Arrows) */}
        {displaySlides.length > 0 && (
          <motion.div
            initial={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{
              duration: 0.4,
              delay: 0.2,
            }}
            className="svc-carousel-wrapper"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="w-full"
            >
              <Swiper
                onSwiper={(swiper) => {
                  swiperInstanceRef.current = swiper;
                }}
                effect="coverflow"
                grabCursor={true}
                slidesPerView="auto"
                centeredSlides={true}
                loop={true}
                loopedSlides={8}
                loopAdditionalSlides={8}
                loopPreventsSliding={false}
                spaceBetween={20}
                speed={2600}
                autoplay={{
                  delay: 0,
                  disableOnInteraction: false,
                  pauseOnMouseEnter: false,
                  stopOnLastSlide: false,
                  waitForTransition: true,
                }}
                onSlideChangeTransitionEnd={(swiper) => {
                  if (swiper && !swiper.destroyed && swiper.autoplay && !swiper.autoplay.running) {
                    swiper.autoplay.start();
                  }
                }}
                onLoopFix={(swiper) => {
                  if (swiper && !swiper.destroyed && swiper.autoplay && !swiper.autoplay.running) {
                    swiper.autoplay.start();
                  }
                }}
                onAutoplayStop={(swiper) => {
                  if (swiper && !swiper.destroyed && swiper.autoplay) {
                    swiper.autoplay.start();
                  }
                }}
                onTouchEnd={(swiper) => {
                  setTimeout(() => {
                    if (swiper && !swiper.destroyed && swiper.autoplay) {
                      swiper.autoplay.start();
                    }
                  }, 80);
                }}
                coverflowEffect={{
                  rotate: 40,
                  stretch: 0,
                  depth: 100,
                  modifier: 1,
                  slideShadows: true,
                }}
                modules={[EffectCoverflow, Autoplay]}
                className="Carousal_003"
              >
                {displaySlides.map((item, index) => (
                  <SwiperSlide
                    key={`${item._id || item.slug}-${index}`}
                    className="svc-swiper-slide"
                  >
                    <div
                      className="svc-card-inner"
                      onClick={() => handleItemClick(item.slug)}
                      role="button"
                      tabIndex={0}
                    >
                      <div className="svc-card-img-box">
                        {item.image ? (
                          <img
                            className="h-full w-full object-cover svc-card-img"
                            src={item.image}
                            alt={item.text || item.title || ''}
                            loading="lazy"
                            decoding="async"
                            width="450"
                            height="280"
                            onError={(e) => {
                              if (item.fallbackImage && e.currentTarget.src !== window.location.origin + item.fallbackImage) {
                                e.currentTarget.src = item.fallbackImage;
                              }
                            }}
                          />
                        ) : (
                          <div className="svc-card-placeholder" />
                        )}
                        <div className="svc-card-overlay" />
                      </div>
                      {item.text || item.title ? (
                        <h3 className="svc-card-label">{item.text || item.title}</h3>
                      ) : null}
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>
            </motion.div>
          </motion.div>
        )}

        {showButton && (
          <div className="svc__btn">
            <Link to="/services-we-provide" className="btn">
              Explore All Services
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { resolveMainServiceImage } from '../../utils/serviceImageMap';
import './ServicesArchitecture.css';

export default function MainServiceCard({ service, index = 0 }) {
  const highlights = Array.isArray(service.capabilities) && service.capabilities.length > 0
    ? service.capabilities.slice(0, 4).map((c) => c.title).filter(Boolean)
    : Array.isArray(service.points)
      ? service.points.slice(0, 4)
      : [];

  const subCount = Array.isArray(service.subServices) ? service.subServices.length : 0;
  const imgSrc = resolveMainServiceImage(service);

  return (
    <Link to={`/services/${service.slug}`} className="svc-main-card">
      <div className="svc-main-card__media">
        <img
          src={imgSrc}
          alt={`${service.title} — BER Services`}
          loading="lazy"
        />
        <span className="svc-main-card__num">{String(index + 1).padStart(2, '0')}</span>
        {subCount > 0 && (
          <span className="svc-main-card__count">{subCount} Specialized Services</span>
        )}
      </div>

      <div className="svc-main-card__body">
        <h3 className="svc-main-card__title">{service.title}</h3>
        <p className="svc-main-card__desc">{service.short || service.tagline}</p>

        {highlights.length > 0 && (
          <ul className="svc-main-card__highlights">
            {highlights.map((item, i) => (
              <li key={i}>
                <CheckCircle2 size={14} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}

        <span className="svc-main-card__cta">
          <span>Explore Services</span>
          <ArrowRight size={16} />
        </span>
      </div>
    </Link>
  );
}

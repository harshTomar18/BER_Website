import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { resolveSubServiceImage } from '../../utils/serviceImageMap';
import './ServicesArchitecture.css';

export default function SubServiceCard({ subService, parentSlug, index = 0 }) {
  const targetParent = parentSlug || subService.parentSlug;
  const imgSrc = resolveSubServiceImage(subService, targetParent);

  return (
    <Link
      to={`/services/${targetParent}/${subService.slug}`}
      className="svc-sub-card"
    >
      <div className="svc-sub-card__media">
        <img
          src={imgSrc}
          alt={`${subService.title} — BER Services`}
          loading="lazy"
        />
      </div>

      <div className="svc-sub-card__body">
        <div className="svc-sub-card__top">
          <span className="svc-sub-card__num">{String(index + 1).padStart(2, '0')}</span>
          {subService.badge && (
            <span className="svc-sub-card__badge">{subService.badge}</span>
          )}
        </div>
        <h3 className="svc-sub-card__title">{subService.title}</h3>
        {subService.short && (
          <p className="svc-sub-card__desc">{subService.short}</p>
        )}
        <span className="svc-sub-card__cta">
          <span>View Solution Details</span>
          <ArrowRight size={15} />
        </span>
      </div>
    </Link>
  );
}

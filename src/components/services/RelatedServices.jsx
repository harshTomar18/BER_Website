import React from 'react';
import SubServiceCard from './SubServiceCard';
import './ServicesArchitecture.css';

export default function RelatedServices({ title = 'Related Specialized Solutions', items = [], parentSlug }) {
  if (!Array.isArray(items) || items.length === 0) return null;

  return (
    <section className="svc-band svc-band--alt">
      <div className="container">
        <div className="svc-l1-header">
          <span className="svc-eyebrow-dark">Explore More</span>
          <h2 className="svc-h2-dark">{title}</h2>
        </div>

        <div className="svc-l1-grid">
          {items.map((item, idx) => (
            <SubServiceCard
              key={item._id || item.slug}
              subService={item}
              parentSlug={parentSlug || item.parentSlug}
              index={idx}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

import React from 'react';
import OdometerNumber from '../OdometerNumber';
import './ServicesArchitecture.css';

export default function ServiceBenefits({ header, benefits = [] }) {
  if (!Array.isArray(benefits) || benefits.length === 0) return null;

  return (
    <section className="svc-band svc-band--alt">
      <div className="container">
        <div className="svc-l1-header">
          <span className="svc-eyebrow-dark">{header?.eyebrow || 'Measurable Outcomes'}</span>
          <h2 className="svc-h2-dark">{header?.title || 'Key Benefits & Business Impact'}</h2>
          {header?.subtitle && <p className="svc-sub-dark">{header.subtitle}</p>}
        </div>

        <div className="svc-benefits-grid">
          {benefits.map((item, idx) => (
            <div key={idx} className="svc-benefit-card">
              <div className="svc-benefit-card__val"><OdometerNumber value={item.value} /></div>
              <div className="svc-benefit-card__lbl">{item.label}</div>
              {item.desc && <p className="svc-benefit-card__desc">{item.desc}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

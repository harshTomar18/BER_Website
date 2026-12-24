import React from 'react';
import './ServicesArchitecture.css';

export default function ServiceProcess({ header, process = [] }) {
  if (!Array.isArray(process) || process.length === 0) return null;

  return (
    <section className="svc-band">
      <div className="container">
        <div className="svc-l1-header">
          <span className="svc-eyebrow-dark">{header?.eyebrow || 'Execution Roadmap'}</span>
          <h2 className="svc-h2-dark">{header?.title || 'Our Structured Delivery Process'}</h2>
          {header?.subtitle && <p className="svc-sub-dark">{header.subtitle}</p>}
        </div>

        <div className="svc-process-grid">
          {process.map((step, idx) => (
            <div key={idx} className="svc-process-card">
              <div className="svc-process-card__step">
                {step.step || String(idx + 1).padStart(2, '0')}
              </div>
              <h3 className="svc-process-card__title">{step.title}</h3>
              <p className="svc-process-card__desc">{step.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

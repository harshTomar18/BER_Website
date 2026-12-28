import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import './ServicesArchitecture.css';

export default function ServiceFAQ({ faqs = [], title = 'Frequently Asked Questions' }) {
  const [openIdx, setOpenIdx] = useState(0);

  if (!Array.isArray(faqs) || faqs.length === 0) return null;

  return (
    <section className="svc-band svc-band--alt">
      <div className="container">
        <div className="svc-l1-header svc-faq-header">
          <span className="svc-eyebrow-dark">Common Questions</span>
          <h2 className="svc-h2-dark">{title}</h2>
        </div>

        <div className="sd-sub-faqs-list">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className={`sd-sub-faq-item ${isOpen ? 'is-open' : ''}`}
                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
              >
                <div className="sd-sub-faq-q">
                  <span>{faq.q}</span>
                  <ChevronRight size={18} className="sd-sub-faq-chevron" />
                </div>
                {isOpen && <p className="sd-sub-faq-a">{faq.a}</p>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

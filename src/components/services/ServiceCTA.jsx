import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useConsult } from '../../context/ConsultContext';
import { company } from '../../config/siteConfig';
import { WhatsAppIcon } from '../SocialIcons';
import './ServicesArchitecture.css';

export default function ServiceCTA({ title, desc, buttonText }) {
  const { openModal } = useConsult();

  return (
    <section className="svc-band">
      <div className="container">
        <div className="svc-cta-box">
          <div>
            <h3>{title || 'Ready to start your digital transformation?'}</h3>
            <p>
              {desc || 'Speak with our senior engineering and strategy team for a tailored roadmap and transparent quote.'}
            </p>
          </div>
          <div className="svc-cta-box__btns">
            <button type="button" className="svc-btn-primary" onClick={openModal}>
              <span>{buttonText || 'Get Free Consultation'}</span>
              <ArrowRight size={17} />
            </button>
            <a
              href={company.whatsapp}
              target="_blank"
              rel="noreferrer"
              className="svc-btn-outline"
            >
              <WhatsAppIcon size={17} color="#25D366" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useConsult } from '../context/ConsultContext';
import './SalePromoPopup.css';

export default function SalePromoPopup() {
  const [open, setOpen] = useState(false);
  const { openModal } = useConsult();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setOpen(true);
    }, 950);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  if (!open) return null;

  const handleClaim = () => {
    setOpen(false);
    openModal();
  };

  return (
    <div
      className="spp-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Festive 50% Off Offer"
      onClick={() => setOpen(false)}
    >
      <div className="spp-dialog" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="spp-close"
          aria-label="Close offer popup"
          onClick={() => setOpen(false)}
        >
          <X size={18} />
        </button>

        <button
          type="button"
          className="spp-trigger"
          onClick={handleClaim}
          aria-label="Claim Your 50% Festive Offer"
        >
          <img
            src="/sale%2050.jpeg"
            alt="Merry Christmas & Happy New Year 2027 Festive Offer — Up to 50% Off on BER Services"
            className="spp-img"
            loading="eager"
          />
        </button>
      </div>
    </div>
  );
}

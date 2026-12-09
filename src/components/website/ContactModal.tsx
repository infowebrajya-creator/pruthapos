
import React from 'react';
import { useCart } from '../../context/WebsiteCartContext';

export default function ContactModal() {
  const { contactModalType, setContactModalType, showToast } = useCart();

  if (!contactModalType) return null;

  const details = {
    Whatsapp: {
      value: '+91 84119 03756',
      note: 'Message us on WhatsApp for zero-commission direct orders, table bookings & VNIT bulk quotes.',
    },
    Email: {
      value: 'hello@pruthacafe.com',
      note: 'Drop us an email anytime for college fest sponsorships, bulk orders, or collaborations.',
    },
    Number: {
      value: '+91 84119 03756',
      note: 'Call our Bajaj Nagar storefront directly (Daily 9:00 AM – 11:00 PM).',
    },
  }[contactModalType];

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(details.value);
    }
    setContactModalType(null);
    showToast(`Copied ${details.value} to clipboard!`);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      className="fixed inset-0 z-50 bg-espressoDark/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 transition-opacity duration-200"
    >
      <div className="bg-cream text-espresso border border-espresso/15 rounded-t-[28px] sm:rounded-[28px] max-w-lg w-full p-6 sm:p-8 shadow-2xl relative">
        <button
          type="button"
          onClick={() => setContactModalType(null)}
          aria-label="Close dialog"
          className="absolute top-5 right-5 w-9 h-9 rounded-full bg-espresso text-cream flex items-center justify-center hover:bg-espressoHover transition-transform active:scale-95"
        >
          ✕
        </button>

        <span className="font-script text-2xl text-espresso/70">Get in Touch</span>
        <h3 id="contact-modal-title" className="font-script text-4xl font-bold text-espresso">
          {contactModalType}
        </h3>
        <p className="mt-2 text-espresso/75 text-sm">{details.note}</p>

        <div className="mt-5 p-4 rounded-2xl bg-white border border-espresso/15 flex items-center justify-between">
          <span className="font-mono font-semibold text-base sm:text-lg">{details.value}</span>
          <button
            type="button"
            onClick={handleCopy}
            className="bg-espresso text-cream text-xs px-4 py-2 rounded-full hover:bg-espressoHover transition-all font-medium"
          >
            Copy
          </button>
        </div>
      </div>
    </div>
  );
}



import React from 'react';
import { useCart } from '../../context/WebsiteCartContext';

export default function HoursModal() {
  const { isHoursModalOpen, setIsHoursModalOpen, siteConfig } = useCart();

  if (!isHoursModalOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="hours-modal-title"
      className="fixed inset-0 z-50 bg-espressoDark/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 transition-opacity duration-200"
    >
      <div className="bg-cream text-espresso border border-espresso/15 rounded-t-[28px] sm:rounded-[28px] max-w-lg w-full p-6 sm:p-8 shadow-2xl relative">
        <button
          type="button"
          onClick={() => setIsHoursModalOpen(false)}
          aria-label="Close dialog"
          className="absolute top-5 right-5 w-9 h-9 rounded-full bg-espresso text-cream flex items-center justify-center hover:bg-espressoHover transition-transform active:scale-95"
        >
          ✕
        </button>

        <span className="font-script text-2xl text-terracotta font-bold">Visit {siteConfig.name}</span>
        <h3 id="hours-modal-title" className="font-script text-4xl font-bold text-espresso">
          Hours &amp; Location
        </h3>
        <p className="mt-2 text-sm text-espresso/80">
          {siteConfig.address}
        </p>

        <div className="mt-5 space-y-3 text-sm text-espresso/80 bg-white/80 p-4 rounded-2xl border border-espresso/10">
          <div className="flex justify-between border-b border-espresso/5 pb-2">
            <span>Monday – Sunday (Open Daily)</span>
            <span className="font-semibold text-espresso">{siteConfig.businessHours}</span>
          </div>
          <div className="flex justify-between border-b border-espresso/5 pb-2">
            <span>Kitchen Type</span>
            <span className="font-semibold text-basil">100% Pure Vegetarian</span>
          </div>
          <div className="flex justify-between">
            <span>Amenities</span>
            <span className="font-semibold text-espresso">Pet-Friendly • Free Parking • UPI</span>
          </div>
        </div>
      </div>
    </div>
  );
}



import React from 'react';
import { useCart } from '../../context/WebsiteCartContext';

const AMENITIES = [
  { icon: '🅿️', label: 'Free Street & Lot Parking' },
  { icon: '🐾', label: 'Pet-Friendly (Dogs Welcome)' },
  { icon: '📱', label: 'NFC / UPI Payments Accepted' },
  { icon: '🚗', label: 'Dine-In & Curbside Pickup' },
];

export default function ContactSection() {
  const { setContactModalType, siteConfig } = useCart();
  const waDigits = (siteConfig.ownerWhatsApp || siteConfig.contactNumber || "918411903756").replace(/\D/g, "");

  return (
    <section id="contact" className="py-20 px-5 sm:px-10 max-w-7xl mx-auto reveal-on-scroll">
      <div className="text-center max-w-2xl mx-auto">
        <span className="font-script text-2xl sm:text-3xl text-terracotta font-bold">Visit Us</span>
        <h2 className="mt-1 font-script text-5xl sm:text-6xl font-bold text-espresso">
          Find Us in Bajaj Nagar, Nagpur
        </h2>
        <p className="mt-3 text-espresso/75 text-base sm:text-lg">
          Just 5 minutes from VNIT! Drop by for dine-in, curbside pickup, or a pet-friendly hangout.
        </p>
      </div>

      {/* Location + Embedded Google Map */}
      <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 rounded-[28px] bg-white/75 backdrop-blur-md border border-espresso/10 p-6 sm:p-8 shadow-sm flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-basil bg-basil/10 px-3 py-1 rounded-full">
              Open Daily • {siteConfig.businessHours}
            </span>
            <h3 className="mt-4 font-script text-3xl sm:text-4xl font-bold text-espresso">
              {siteConfig.name}
            </h3>
            <p className="mt-2 text-sm text-espresso/80 leading-relaxed">
              {siteConfig.address}
            </p>

            {/* Amenities */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {AMENITIES.map((a) => (
                <div
                  key={a.label}
                  className="flex items-center gap-2.5 bg-cream/80 border border-espresso/10 rounded-xl px-3 py-2 text-xs font-medium text-espresso"
                >
                  <span className="text-base">{a.icon}</span>
                  <span>{a.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-espresso/10 flex flex-col sm:flex-row gap-3">
            <a
              href={siteConfig.googleMapsUrl || "https://www.google.com/maps/search/?api=1&query=Prutha%27s+Cafe+Bajaj+Nagar+Nagpur+440010"}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-h-[44px] flex items-center justify-center text-center bg-terracotta text-white px-5 py-3 rounded-full text-sm font-semibold shadow-pill hover:bg-terracottaHover transition-all"
            >
              Get Directions ↗
            </a>
            <a
              href={`https://wa.me/${waDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-h-[44px] flex items-center justify-center text-center bg-espresso text-cream px-5 py-3 rounded-full text-sm font-semibold hover:bg-espressoHover transition-all"
            >
              WhatsApp Us
            </a>
          </div>
        </div>

        {/* Embedded Google Map */}
        <div className="lg:col-span-7 rounded-[24px] sm:rounded-[28px] overflow-hidden border border-espresso/10 shadow-sm h-[240px] sm:h-auto sm:min-h-[320px] bg-white/60">
          <iframe
            title="Prutha's Cafe Bajaj Nagar Nagpur Location Map"
            src="https://www.google.com/maps?q=Prutha%27s+Cafe,+Bajaj+Nagar,+Nagpur,+Maharashtra+440010&output=embed"
            className="w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>

      {/* Contact Channels */}
      <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto">
        <button
          type="button"
          onClick={() => setContactModalType('Whatsapp')}
          className="contact-channel-btn group rounded-3xl p-6 bg-white/70 backdrop-blur-md border border-espresso/10 shadow-sm hover:shadow-glass hover:-translate-y-1 transition-all flex flex-col items-center gap-3 text-center"
        >
          <span className="w-14 h-14 rounded-full bg-basil text-white flex items-center justify-center shadow-pill group-hover:scale-110 transition-transform text-xl">
            💬
          </span>
          <span className="font-script text-3xl font-bold text-espresso">WhatsApp Order</span>
          <span className="text-xs text-espresso/70">+91 84119 03756 • 0% Commission</span>
        </button>

        <button
          type="button"
          onClick={() => setContactModalType('Number')}
          className="contact-channel-btn group rounded-3xl p-6 bg-white/70 backdrop-blur-md border border-espresso/10 shadow-sm hover:shadow-glass hover:-translate-y-1 transition-all flex flex-col items-center gap-3 text-center"
        >
          <span className="w-14 h-14 rounded-full bg-terracotta text-white flex items-center justify-center shadow-pill group-hover:scale-110 transition-transform text-xl">
            📞
          </span>
          <span className="font-script text-3xl font-bold text-espresso">Call Cafe</span>
          <span className="text-xs text-espresso/70">+91 84119 03756 • 9 AM – 11 PM</span>
        </button>

        <a
          href="https://www.instagram.com/pruthaofficial/"
          target="_blank"
          rel="noopener noreferrer"
          className="contact-channel-btn group rounded-3xl p-6 bg-white/70 backdrop-blur-md border border-espresso/10 shadow-sm hover:shadow-glass hover:-translate-y-1 transition-all flex flex-col items-center gap-3 text-center"
        >
          <span className="w-14 h-14 rounded-full bg-espresso text-cream flex items-center justify-center shadow-pill group-hover:scale-110 transition-transform text-xl">
            📸
          </span>
          <span className="font-script text-3xl font-bold text-espresso">Instagram</span>
          <span className="text-xs text-espresso/70">@pruthaofficial • Reels &amp; Updates</span>
        </a>
      </div>
    </section>
  );
}


import React from 'react';
import { useCart } from '../../context/WebsiteCartContext';

export default function MobileBottomBar() {
  const { totalItems, total, setIsOrderModalOpen } = useCart();

  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-40 px-3 pb-3 pt-2 bg-gradient-to-t from-cream via-cream/95 to-transparent pointer-events-none">
      <div className="pointer-events-auto max-w-md mx-auto bg-espresso text-cream rounded-full p-1.5 shadow-glass border border-cream/15 flex items-center gap-2">
        <a
          href="https://wa.me/918411903756?text=Hi%20Prutha%27s%20Cafe!%20I%27d%20like%20to%20place%20a%20direct%20order."
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 bg-basil text-white text-center py-2.5 px-3 rounded-full text-xs font-semibold active:scale-[0.98] transition-transform"
        >
          WhatsApp Order
        </a>
        <button
          type="button"
          onClick={() => setIsOrderModalOpen(true)}
          className="flex-1 bg-terracotta text-white text-center py-2.5 px-3 rounded-full text-xs font-semibold active:scale-[0.98] transition-transform"
        >
          {totalItems > 0
            ? `Tray (${totalItems}) • ₹${Math.round(total)}`
            : 'Open Order Tray'}
        </button>
      </div>
    </div>
  );
}

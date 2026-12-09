
import React from 'react';
import { useCart } from '../../context/WebsiteCartContext';

export default function Toast() {
  const { toast } = useCart();

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-20 md:bottom-5 left-4 right-4 md:left-auto md:right-5 z-50 bg-espresso text-cream px-5 py-3 rounded-full shadow-pill text-xs sm:text-sm font-medium text-center transition-all duration-300 pointer-events-none ${
        toast.visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
      }`}
    >
      {toast.message}
    </div>
  );
}



import React from 'react';
import { WebsiteLink as Link } from './NextShim';
import { useCart } from '../../context/WebsiteCartContext';

export default function Footer({ onOpenBlueprint }: { onOpenBlueprint: () => void }) {
  const { setActiveCategory, setIsHoursModalOpen } = useCart();

  const handleFilterClick = (cat: string) => {
    setActiveCategory(cat);
    const menuEl = document.getElementById('menu');
    if (menuEl) {
      menuEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="bg-espresso text-cream pt-14 sm:pt-16 pb-24 md:pb-12 px-6 sm:px-14 rounded-t-[32px] max-w-7xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-cream/15">
        <div className="md:col-span-5">
          <p className="font-script text-5xl sm:text-6xl font-bold tracking-tight text-cream">
            Prutha&apos;s Cafe
          </p>
          <p className="mt-3 text-cream/75 max-w-sm text-sm leading-relaxed">
            Nagpur’s coziest 100% Pure Vegetarian, Women-Owned Artisan Cafe &amp; Pizzeria. Just 5 minutes from VNIT in Bajaj Nagar.
          </p>
          <p className="mt-3 text-xs text-cream/60">
            Shop No. 3, Raghokul Building, Central Bazar Road, Bajaj Nagar, Nagpur – 440010
          </p>
        </div>

        {/* Column 1 */}
        <div className="md:col-span-2 flex flex-col gap-2.5 text-sm">
          <button
            type="button"
            onClick={() => handleFilterClick('All')}
            className="text-left font-semibold text-cream hover:underline"
          >
            Menu
          </button>
          <button
            type="button"
            onClick={() => handleFilterClick('Pizzas')}
            className="text-left text-cream/75 hover:text-cream transition-colors"
          >
            Pizzas
          </button>
          <button
            type="button"
            onClick={() => handleFilterClick('Snacks & Sides')}
            className="text-left text-cream/75 hover:text-cream transition-colors"
          >
            Cheese Nuggets
          </button>
          <button
            type="button"
            onClick={() => handleFilterClick('Student Combos')}
            className="text-left text-cream/75 hover:text-cream transition-colors"
          >
            Student Combos
          </button>
        </div>

        {/* Column 2 */}
        <div className="md:col-span-2 flex flex-col gap-2.5 text-sm">
          <Link href="#contact" className="font-semibold text-cream hover:underline">
            Visit Us
          </Link>
          <button
            type="button"
            id="footer-hours-btn"
            onClick={() => setIsHoursModalOpen(true)}
            className="text-left text-cream/75 hover:text-cream transition-colors"
          >
            Hours (9 AM – 11 PM)
          </button>
          <Link href="#story" className="text-cream/75 hover:text-cream transition-colors">
            Our Story
          </Link>
        </div>

        {/* Column 3 */}
        <div className="md:col-span-3 flex flex-col gap-2.5 text-sm">
          <span className="font-semibold text-cream">Order Direct</span>
          <a
            href="https://wa.me/918411903756"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cream/75 hover:text-cream transition-colors"
          >
            WhatsApp: +91 84119 03756
          </a>
          <a
            href="https://www.zomato.com/nagpur/pruthas-cafe-bajaj-nagar/order"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cream/75 hover:text-cream transition-colors"
          >
            Zomato ↗
          </a>
          <a
            href="https://www.swiggy.com/city/nagpur/pruthas-cafe-bajaj-nagar-rest1415280"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cream/75 hover:text-cream transition-colors"
          >
            Swiggy ↗
          </a>
          <a
            href="https://www.instagram.com/pruthaofficial/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cream/75 hover:text-cream transition-colors"
          >
            Instagram @pruthaofficial ↗
          </a>
        </div>
      </div>

      <div className="pt-8 flex flex-wrap items-center justify-between gap-4 text-xs text-cream/60">
        <span>© 2026 Prutha&apos;s Cafe, Bajaj Nagar, Nagpur. 100% Pure Vegetarian • Women-Owned.</span>
        <Link
          href="/admin/login"
          className="bg-cream/10 hover:bg-cream/20 text-cream px-4 py-2 rounded-full transition-colors"
        >
          Staff POS Portal →
        </Link>
      </div>
    </footer>
  );
}

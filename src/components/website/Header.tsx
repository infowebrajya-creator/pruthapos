
import React from 'react';
import { WebsiteLink as Link } from './NextShim';
import { useCart } from '../../context/WebsiteCartContext';

export default function Header() {
  const { totalItems, setIsOrderModalOpen, isNavOpen, setIsNavOpen, tableNumber, siteConfig } = useCart();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-3 sm:px-10 py-3 sm:py-4 transition-all duration-300" id="main-header">
      <div className="max-w-7xl mx-auto flex items-center justify-between bg-cream/85 backdrop-blur-md border border-espresso/10 rounded-full px-4 sm:px-6 py-2.5 sm:py-3 shadow-sm gap-2">
        <Link href="#hero" className="font-script text-2xl sm:text-3xl font-bold tracking-tight text-espresso hover:opacity-80 transition-opacity flex items-center gap-2 min-w-0">
          <span className="truncate">{siteConfig.name}</span>
          {tableNumber ? (
            <span className="inline-block text-[11px] font-sans font-bold bg-terracotta text-white px-2.5 py-0.5 rounded-full whitespace-nowrap">
              Table #{tableNumber} • Dine-in
            </span>
          ) : siteConfig.badgeText ? (
            <span className="hidden sm:inline-block text-[11px] font-sans font-semibold bg-basil/10 text-basil px-2.5 py-0.5 rounded-full">
              {siteConfig.badgeText}
            </span>
          ) : null}
        </Link>

        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          <button
            id="nav-order-btn"
            type="button"
            onClick={() => setIsOrderModalOpen(true)}
            className="bg-terracotta text-white px-4 sm:px-6 py-2 sm:py-2.5 rounded-full text-xs sm:text-base font-semibold shadow-pill hover:bg-terracottaHover hover:scale-[1.03] active:scale-[0.97] transition-all flex items-center gap-1.5 sm:gap-2"
          >
            <span>Order Now</span>
            {totalItems > 0 && (
              <span id="cart-badge" className="bg-cream text-espresso text-xs font-bold px-2 py-0.5 rounded-full">
                {totalItems}
              </span>
            )}
          </button>

          <button
            id="menu-toggle-btn"
            type="button"
            onClick={() => setIsNavOpen(!isNavOpen)}
            aria-label="Toggle navigation menu"
            className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-espresso text-cream flex items-center justify-center shadow-pill hover:bg-espressoHover hover:scale-105 active:scale-95 transition-all"
          >
            <span id="menu-toggle-icon" className="font-mono text-xl leading-none select-none">
              {isNavOpen ? '✕' : '='}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}

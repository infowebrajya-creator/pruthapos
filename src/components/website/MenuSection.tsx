
import React from 'react';
import { WebsiteImage as Image } from './NextShim';
import { WebsiteMenuItem as MenuItem } from '../../context/WebsiteCartContext';
import { useCart } from '../../context/WebsiteCartContext';

interface MenuSectionProps {
  initialItems: MenuItem[];
}

const CATEGORIES = [
  'All',
  'Pizzas',
  'Burgers & Sandwiches',
  'Snacks & Sides',
  'Beverages',
  'Student Combos',
];

export default function MenuSection({ initialItems }: MenuSectionProps) {
  const { activeCategory, setActiveCategory, addToCart } = useCart();

  const categories = React.useMemo(() => {
    const dynamic = Array.from(new Set(initialItems.map((i) => i.category).filter(Boolean)));
    return ['All', ...(dynamic.length > 0 ? dynamic : CATEGORIES.slice(1))];
  }, [initialItems]);

  const filteredItems =
    activeCategory === 'All'
      ? initialItems
      : initialItems.filter((item) => item.category === activeCategory);

  return (
    <section id="menu" className="py-14 sm:py-20 px-4 sm:px-10 max-w-7xl mx-auto reveal-on-scroll">
      <div className="text-center max-w-3xl mx-auto">
        <h2 className="font-script text-4xl sm:text-6xl font-bold text-espresso">
          Explore What&apos;s on Our Menu
        </h2>
        <p className="mt-2 sm:mt-3 text-espresso/75 text-sm sm:text-lg">
          Hand-stretched pizzas, crispy burgers, Bajaj Nagar&apos;s favorite cheese corn nuggets, and thick shakes. Tap any dish to add to your zero-commission order.
        </p>

        {/* Category Filter Tabs (Horizontally scrollable on mobile) */}
        <div
          id="menu-filter-tabs"
          className="mt-6 sm:mt-8 flex sm:inline-flex items-center justify-start sm:justify-center gap-1.5 sm:gap-2 p-1.5 bg-white/75 backdrop-blur-md rounded-full border border-espresso/10 shadow-sm overflow-x-auto no-scrollbar max-w-full"
        >
          {categories.map((cat) => {
            const isCurrent = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                data-category={cat}
                onClick={() => setActiveCategory(cat)}
                className={
                  isCurrent
                    ? 'menu-tab-btn flex-shrink-0 whitespace-nowrap bg-terracotta text-white px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all shadow-sm'
                    : 'menu-tab-btn flex-shrink-0 whitespace-nowrap text-espresso hover:bg-espresso/5 px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-medium transition-all'
                }
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Menu Cards Grid (2 columns on mobile!) */}
      <div
        id="menu-grid"
        className="mt-8 sm:mt-12 grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6"
      >
        {filteredItems.map((item, idx) => (
          <article
            key={item.id || item.slug}
            style={{ animationDelay: `${Math.min(idx, 12) * 40}ms` }}
            onClick={() => {
              if (item.isAvailable !== false) {
                addToCart(item);
              }
            }}
            data-menu-item={item.title}
            className={`menu-card-enter group relative rounded-2xl sm:rounded-3xl p-2 sm:p-3 bg-white/75 backdrop-blur-md border border-espresso/10 shadow-sm hover:shadow-glass transition-all duration-300 flex flex-col ${
              item.isAvailable !== false
                ? 'cursor-pointer hover:-translate-y-1 active:scale-[0.98]'
                : 'opacity-60 cursor-not-allowed'
            }`}
          >
            <div className="relative aspect-[4/3] w-full rounded-xl sm:rounded-2xl overflow-hidden bg-espresso/5">
              <Image
                src={item.imageUrl}
                alt={item.title}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              {/* 100% Pure Veg Indicator */}
              <div
                title="100% Pure Vegetarian"
                className="absolute top-2 left-2 sm:top-3 sm:left-3 w-4 h-4 sm:w-5 sm:h-5 rounded bg-white/95 border-2 border-basil flex items-center justify-center shadow-sm"
              >
                <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-basil" />
              </div>

              <span className="absolute top-2 right-2 sm:top-3 sm:right-3 text-[11px] sm:text-xs font-bold text-white bg-espresso/85 backdrop-blur-md px-2 sm:px-3 py-0.5 sm:py-1 rounded-full shadow-sm">
                {item.isAvailable === false ? 'Sold Out' : `₹${Math.round(item.price)}`}
              </span>
            </div>

            <div className="pt-2.5 sm:pt-3.5 px-1 pb-1 flex-1 flex flex-col justify-between">
              <div>
                <div className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wide text-terracotta truncate">
                  {item.category}
                </div>
                <h3 className="font-script text-lg sm:text-2xl font-bold text-espresso leading-tight mt-0.5 line-clamp-2">
                  {item.title}
                </h3>
                {item.description && (
                  <p className="hidden sm:line-clamp-2 mt-1.5 text-xs text-espresso/70 leading-relaxed">
                    {item.description}
                  </p>
                )}
              </div>

              <div className="mt-2 sm:mt-3 pt-2 border-t border-espresso/10 flex items-center justify-between">
                <span className="text-xs sm:text-sm font-bold text-espresso">₹{Math.round(item.price)}</span>
                <span className="text-[11px] sm:text-xs font-semibold bg-terracotta/10 text-terracotta group-hover:bg-terracotta group-hover:text-white px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full transition-colors">
                  {item.isAvailable === false ? 'Sold Out' : '+ Add'}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Direct Ordering & Aggregator Action Strip */}
      <div className="mt-10 sm:mt-14 rounded-[24px] sm:rounded-[28px] bg-espresso text-cream p-5 sm:p-8 flex flex-col lg:flex-row items-center justify-between gap-5 sm:gap-6 shadow-glass">
        <div className="text-center lg:text-left">
          <div className="text-xs font-semibold uppercase tracking-wider text-terracotta">
            Zero-Commission Direct Ordering
          </div>
          <h3 className="font-script text-3xl sm:text-4xl font-bold mt-1">
            Order Direct or via Your Favorite App
          </h3>
          <p className="text-xs sm:text-sm text-cream/75 mt-1">
            Skip aggregator fees by ordering directly on WhatsApp (+91 84119 03756) for Bajaj Nagar pickup or delivery.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-2.5 sm:gap-3 w-full lg:w-auto">
          <a
            href="https://wa.me/918411903756?text=Hi%20Prutha%27s%20Cafe!%20I%27d%20like%20to%20place%20a%20direct%20order."
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] flex items-center justify-center bg-basil hover:bg-basil/90 text-white px-6 py-3 rounded-full text-sm font-semibold shadow-pill transition-all hover:scale-105"
          >
            WhatsApp Order (+91 84119 03756)
          </a>
          <a
            href="https://www.zomato.com/nagpur/pruthas-cafe-bajaj-nagar/order"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] flex items-center justify-center bg-terracotta hover:bg-terracottaHover text-white px-6 py-3 rounded-full text-sm font-semibold shadow-pill transition-all hover:scale-105"
          >
            Order on Zomato ↗
          </a>
          <a
            href="https://www.swiggy.com/city/nagpur/pruthas-cafe-bajaj-nagar-rest1415280"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] flex items-center justify-center bg-white text-espresso hover:bg-cream px-6 py-3 rounded-full text-sm font-semibold shadow-pill transition-all hover:scale-105"
          >
            Order on Swiggy ↗
          </a>
        </div>
      </div>
    </section>
  );
}


import React, { useRef, useEffect } from 'react';
import { WebsiteLink as Link } from './NextShim';
import { WebsiteImage as Image } from './NextShim';
import { useCart } from '../../context/WebsiteCartContext';

const USP_BADGES = [
  { icon: '🌿', title: '100% Pure Vegetarian', subtitle: 'Eggless & Meat-Free Kitchen', highlight: true },
  { icon: '👩‍🍳', title: 'Women-Owned & Chef-Crafted', subtitle: 'By Chef Prutha', highlight: false },
  { icon: '🐾', title: 'Pet-Friendly Cafe', subtitle: 'Dogs Welcome Indoors & Out', highlight: false },
  { icon: '🎓', title: '5 Mins from VNIT', subtitle: 'Student & Group Hangout Spot', highlight: false },
];

const REVIEWS = [
  {
    quote: "Chef Prutha's warmth makes you feel right at home. The Cheese Corn Nuggets and homemade-base pizzas are unbeatable in Bajaj Nagar!",
    author: 'Aarav M. • VNIT Nagpur',
  },
  {
    quote: 'Coziest 100% veg pizzeria near VNIT! Love that it is pet-friendly and everything is freshly baked from scratch.',
    author: 'Sneha K. • Local Guide',
  },
];

export default function HeroSection() {
  const { addToCart, siteConfig } = useCart();
  const heroRef = useRef<HTMLElement>(null);
  const leftCardRef = useRef<HTMLDivElement>(null);
  const rightCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!heroRef.current) return;
      const rect = heroRef.current.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;

      if (leftCardRef.current) {
        leftCardRef.current.style.setProperty('--px-left', `${(nx * -22).toFixed(1)}px`);
        leftCardRef.current.style.setProperty('--py-left', `${(ny * -18).toFixed(1)}px`);
      }
      if (rightCardRef.current) {
        rightCardRef.current.style.setProperty('--px-right', `${(nx * 24).toFixed(1)}px`);
        rightCardRef.current.style.setProperty('--py-right', `${(ny * 20).toFixed(1)}px`);
      }
    };

    const hero = heroRef.current;
    if (hero) hero.addEventListener('mousemove', handleMouseMove);
    return () => {
      if (hero) hero.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  const handleQuickAdd = (slug: string, title: string, category: string, price: number, imageUrl: string) => {
    addToCart({
      id: slug,
      slug,
      title,
      category,
      price,
      imageUrl,
      isAvailable: true,
      sortOrder: 0,
    });
  };

  return (
    <section id="hero" ref={heroRef} className="relative pt-24 sm:pt-36 pb-12 sm:pb-16 px-4 sm:px-10 max-w-7xl mx-auto">
      {/* Centered Heading & Copy */}
      <div className="text-center max-w-4xl mx-auto">
        <h1 className="font-script text-4xl sm:text-7xl md:text-8xl font-bold tracking-tight text-espresso leading-[0.98] animate-spring-up">
          {siteConfig.heroTitle}
        </h1>
        <p className="mt-4 sm:mt-5 text-sm sm:text-lg md:text-xl text-espresso/80 leading-relaxed max-w-2xl mx-auto animate-spring-up delay-100">
          {siteConfig.heroSubtitle}
        </p>

        {/* CTA Pill Button */}
        <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4 animate-spring-up delay-200 max-w-md sm:max-w-none mx-auto">
          <Link
            href="#menu"
            className="min-h-[44px] bg-white text-espresso px-6 sm:px-8 py-3 sm:py-3.5 rounded-full font-semibold text-sm sm:text-base shadow-md border border-espresso/15 hover:bg-white/90 hover:scale-[1.03] active:scale-[0.98] transition-all flex items-center justify-center"
          >
            View Full Menu
          </Link>
        </div>
      </div>

      {/* 4 Prominent USP Badges */}
      <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 max-w-5xl mx-auto animate-spring-up delay-200">
        {USP_BADGES.map((badge) => (
          <div
            key={badge.title}
            className={`rounded-2xl p-3.5 sm:p-4 border backdrop-blur-md flex items-center gap-3 shadow-sm ${
              badge.highlight
                ? 'bg-basil/10 border-basil/25 text-espresso'
                : 'bg-white/70 border-espresso/10 text-espresso'
            }`}
          >
            <span className="text-2xl flex-shrink-0">{badge.icon}</span>
            <div className="text-left">
              <div className="text-xs sm:text-sm font-bold leading-tight">{badge.title}</div>
              <div className="text-[11px] sm:text-xs text-espresso/70 mt-0.5">{badge.subtitle}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Visual Frame & Floating Cards */}
      <div id="hero-visual-stage" className="relative mt-12 sm:mt-14 max-w-5xl mx-auto">
        {/* Left Floating Card: "Tandoori Paneer" */}
        <div
          id="float-card-left"
          ref={leftCardRef}
          onClick={() =>
            handleQuickAdd(
              'peppy-tandoori-paneer-pizza',
              'Peppy / Tandoori Paneer Pizza',
              'Pizzas',
              377,
              '/assets/menu/paneer-pizza.png'
            )
          }
          className="hero-float-left hidden md:block absolute -left-6 lg:-left-12 top-10 z-20 w-48 lg:w-56 rounded-3xl p-3 bg-white/70 backdrop-blur-md border border-white/80 shadow-glass cursor-pointer group"
        >
          <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-espresso/5">
            <Image
              src="/assets/menu/paneer-pizza.png"
              alt="Tandoori Paneer Pizza"
              fill
              sizes="(max-width: 1024px) 192px, 224px"
              priority
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute bottom-3 inset-x-3 bg-white/85 backdrop-blur-md rounded-full py-1.5 px-3 text-center border border-white/60 shadow-sm">
              <span className="font-script text-lg font-bold text-espresso">Tandoori Paneer • ₹377</span>
            </div>
          </div>
        </div>

        {/* Right Floating Card: "Cheese Corn Nuggets" */}
        <div
          id="float-card-right"
          ref={rightCardRef}
          onClick={() =>
            handleQuickAdd(
              'cheese-corn-nuggets',
              'Cheese Corn Nuggets [6 pcs]',
              'Snacks & Sides',
              153,
              '/assets/menu/margherita-pizza.png'
            )
          }
          className="hero-float-right hidden md:block absolute -right-6 lg:-right-12 bottom-10 z-20 w-48 lg:w-56 rounded-3xl p-3 bg-white/70 backdrop-blur-md border border-white/80 shadow-glass cursor-pointer group"
        >
          <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-espresso/5">
            <Image
              src="/assets/menu/margherita-pizza.png"
              alt="Cheese Corn Nuggets & Sides"
              fill
              sizes="(max-width: 1024px) 192px, 224px"
              priority
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute bottom-3 inset-x-3 bg-white/85 backdrop-blur-md rounded-full py-1.5 px-3 text-center border border-white/60 shadow-sm">
              <span className="font-script text-lg font-bold text-espresso">Cheese Nuggets • ₹153</span>
            </div>
          </div>
        </div>

        {/* Central Hero Cheesy Pizza Pull Photo */}
        <div className="relative rounded-[32px] p-3 bg-white/60 backdrop-blur-md border border-espresso/10 shadow-glass overflow-hidden animate-spring-up delay-300">
          <div className="relative aspect-[16/10] w-full rounded-[24px] overflow-hidden bg-espresso/10">
            <Image
              src="/assets/hero/pizza-pull.png"
              alt="Cheesy vegetarian pizza pull at Prutha's Cafe Bajaj Nagar Nagpur"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 1024px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-espresso/50 via-transparent to-transparent pointer-events-none" />
            <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
              <span className="bg-white/90 backdrop-blur-md text-espresso text-[11px] sm:text-xs font-semibold px-3 py-1 rounded-full shadow-sm">
                🍕 Fresh Homemade Bases
              </span>
              <span className="bg-basil text-white text-[11px] sm:text-xs font-semibold px-3 py-1 rounded-full shadow-sm">
                Daily 9 AM – 11 PM
              </span>
            </div>
          </div>
        </div>

        {/* Mobile Quick-Add Cards Row */}
        <div className="grid grid-cols-2 gap-3 mt-4 md:hidden">
          <button
            type="button"
            onClick={() =>
              handleQuickAdd(
                'peppy-tandoori-paneer-pizza',
                'Peppy / Tandoori Paneer Pizza',
                'Pizzas',
                377,
                '/assets/menu/paneer-pizza.png'
              )
            }
            className="rounded-2xl p-2 bg-white/75 backdrop-blur-md border border-espresso/10 shadow-sm text-left active:scale-[0.98] transition-transform"
          >
            <div className="relative aspect-[4/3] rounded-xl overflow-hidden">
              <Image
                src="/assets/menu/paneer-pizza.png"
                alt="Tandoori Paneer Pizza"
                fill
                sizes="50vw"
                className="object-cover"
              />
            </div>
            <div className="mt-2 px-1 flex items-center justify-between">
              <span className="font-script text-lg font-bold text-espresso truncate">Tandoori Paneer</span>
              <span className="text-xs font-bold text-terracotta">₹377</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() =>
              handleQuickAdd(
                'cheese-corn-nuggets',
                'Cheese Corn Nuggets [6 pcs]',
                'Snacks & Sides',
                153,
                '/assets/menu/margherita-pizza.png'
              )
            }
            className="rounded-2xl p-2 bg-white/75 backdrop-blur-md border border-espresso/10 shadow-sm text-left active:scale-[0.98] transition-transform"
          >
            <div className="relative aspect-[4/3] rounded-xl overflow-hidden">
              <Image
                src="/assets/menu/margherita-pizza.png"
                alt="Cheese Corn Nuggets"
                fill
                sizes="50vw"
                className="object-cover"
              />
            </div>
            <div className="mt-2 px-1 flex items-center justify-between">
              <span className="font-script text-lg font-bold text-espresso truncate">Cheese Nuggets</span>
              <span className="text-xs font-bold text-terracotta">₹153</span>
            </div>
          </button>
        </div>
      </div>

      {/* Social Proof Strip: 5.0-star Google Rating */}
      <div className="mt-10 max-w-5xl mx-auto rounded-3xl bg-white/75 backdrop-blur-md border border-espresso/10 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4 flex-shrink-0">
            <div className="w-14 h-14 rounded-2xl bg-terracotta/10 border border-terracotta/25 flex flex-col items-center justify-center">
              <span className="font-bold text-xl text-terracotta leading-none">5.0</span>
              <span className="text-[11px] text-amber-500 tracking-tighter mt-0.5">★★★★★</span>
            </div>
            <div>
              <div className="font-bold text-espresso text-sm sm:text-base">5.0★ Rated on Google</div>
              <div className="text-xs text-espresso/70">Loved by Bajaj Nagar &amp; VNIT Students</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
            {REVIEWS.map((rev) => (
              <div key={rev.author} className="bg-cream/80 rounded-2xl p-3.5 border border-espresso/10">
                <p className="text-xs text-espresso/85 leading-relaxed">&ldquo;{rev.quote}&rdquo;</p>
                <div className="mt-1.5 text-[11px] font-semibold text-terracotta">{rev.author}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

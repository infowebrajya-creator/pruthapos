
import React from 'react';
import { WebsiteImage as Image } from './NextShim';

const MILESTONES = [
  {
    step: '01 • Age 5',
    title: 'Standing on a Kitchen Stool',
    desc: 'Chef Prutha’s culinary journey began at age 5, watching, whisking, and experimenting in her home kitchen.',
  },
  {
    step: '02 • Katol & College Fests',
    title: 'Aroma by Prutha',
    desc: 'What started as a beloved cloud kitchen in Katol and packed college-fest stalls quickly won hearts across the region.',
  },
  {
    step: '03 • Bajaj Nagar, Nagpur',
    title: "Prutha's Cafe & Pizzeria",
    desc: 'Today, it has evolved into a warm, women-owned, 100% pure veg pizzeria and pet-friendly hangout—just 5 minutes from VNIT.',
  },
];

export default function StorySection() {
  return (
    <section id="story" className="py-14 sm:py-20 px-4 sm:px-10 max-w-7xl mx-auto reveal-on-scroll">
      <div className="rounded-[28px] sm:rounded-[32px] bg-white/70 backdrop-blur-md border border-espresso/10 p-5 sm:p-12 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-center">
        {/* Story Copy */}
        <div className="lg:col-span-7">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-terracotta bg-terracotta/10 px-3.5 py-1 rounded-full">
            👩‍🍳 Our Story • Women-Owned
          </span>
          <h2 className="mt-4 font-script text-4xl sm:text-6xl font-bold text-espresso leading-tight">
            The Little Chef Who Grew Up
          </h2>
          <p className="mt-4 text-espresso/80 text-base sm:text-lg leading-relaxed">
            Founded by <strong>Chef Prutha</strong>, whose culinary journey started at age 5 standing on a stool in her home kitchen. What began as <em>Aroma by Prutha</em>—a beloved cloud kitchen in Katol and popular college-fest stalls—evolved into a cozy, aesthetic brick-and-mortar pizzeria in Bajaj Nagar, just 5 minutes from VNIT.
          </p>

          {/* 3 Milestones */}
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {MILESTONES.map((m) => (
              <div key={m.step} className="rounded-2xl bg-cream p-4 border border-espresso/10">
                <div className="text-xs font-bold text-terracotta">{m.step}</div>
                <div className="font-script text-2xl font-bold text-espresso mt-1">{m.title}</div>
                <p className="mt-1.5 text-xs text-espresso/75 leading-relaxed">{m.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
            <a
              href="https://www.instagram.com/reel/DZhkXSwRYla/"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] bg-espresso text-cream px-6 py-3 rounded-full text-sm font-semibold shadow-pill hover:bg-espressoHover transition-all flex items-center justify-center gap-2"
            >
              <span>▶ Watch Chef Prutha’s Story Reel</span>
            </a>
            <a
              href="https://www.instagram.com/pruthaofficial/"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] bg-white text-espresso border border-espresso/15 px-6 py-3 rounded-full text-sm font-semibold hover:bg-cream transition-all flex items-center justify-center"
            >
              Follow @pruthaofficial ↗
            </a>
          </div>
        </div>

        {/* Instagram Reel Visual Card */}
        <div className="lg:col-span-5">
          <a
            href="https://www.instagram.com/reel/DZhkXSwRYla/"
            target="_blank"
            rel="noopener noreferrer"
            className="block group relative rounded-[24px] sm:rounded-[28px] overflow-hidden border border-espresso/15 bg-espressoDark shadow-glass aspect-[4/3] sm:aspect-[4/5]"
          >
            <Image
              src="/assets/hero/pizza-pull.png"
              alt="Prutha's Cafe Story on Instagram @pruthaofficial"
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-espressoDark/90 via-espressoDark/20 to-transparent" />
            <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md text-espresso text-xs font-bold px-3.5 py-1.5 rounded-full">
              @pruthaofficial • Reel
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-terracotta text-white flex items-center justify-center shadow-2xl group-hover:scale-110 transition-transform text-xl">
                ▶
              </div>
            </div>
            <div className="absolute bottom-5 inset-x-5 text-cream">
              <div className="font-script text-3xl font-bold">From Katol to Bajaj Nagar</div>
              <p className="text-xs text-cream/80 mt-1">
                100% Pure Veg • Homemade Bases • Pet-Friendly Cafe
              </p>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
}

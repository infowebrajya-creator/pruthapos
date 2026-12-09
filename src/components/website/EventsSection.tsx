
import React from 'react';
import { WebsiteImage as Image } from './NextShim';
import { useCart } from '../../context/WebsiteCartContext';

export default function EventsSection() {
  const { setIsInquiryModalOpen } = useCart();

  return (
    <section id="events" className="py-20 px-5 sm:px-10 max-w-7xl mx-auto reveal-on-scroll">
      <div className="text-center max-w-2xl mx-auto">
        <span className="font-script text-2xl sm:text-3xl text-terracotta font-bold">
          Party, Bulk &amp; College Fest Orders
        </span>
        <h2 className="mt-1 font-script text-5xl sm:text-6xl font-bold text-espresso">
          VNIT Fests, Birthdays &amp; Bulk Boxes
        </h2>
        <p className="mt-3 text-espresso/75 text-base sm:text-lg">
          Planning a VNIT club meetup, hostel birthday bash, or corporate team lunch? Order custom Pizza, Burger &amp; Snack boxes straight from Chef Prutha&apos;s kitchen.
        </p>
      </div>

      {/* Bento Grid: 2 Top Cards + 1 Wide Bottom Card */}
      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 1: VNIT & College Fest Stalls */}
        <div className="rounded-[28px] p-5 bg-white/75 backdrop-blur-md border border-espresso/10 shadow-sm hover:shadow-glass transition-all flex flex-col justify-between group">
          <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-espresso/5">
            <Image
              src="/assets/menu/paneer-pizza.png"
              alt="VNIT College Fest & Group Hangouts"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
          <div className="pt-6 pb-2 px-2">
            <h3 className="font-script text-3xl sm:text-4xl font-bold text-espresso">
              VNIT &amp; College Fest Bulk Orders
            </h3>
            <p className="mt-2 text-espresso/75 leading-relaxed">
              Just 5 minutes from VNIT! Special student-friendly rates on bulk pizza, burger, and cheese corn nugget boxes for fests, hackathons, and club nights.
            </p>
          </div>
        </div>

        {/* Card 2: Birthday & Pet-Friendly Parties */}
        <div className="rounded-[28px] p-5 bg-white/75 backdrop-blur-md border border-espresso/10 shadow-sm hover:shadow-glass transition-all flex flex-col justify-between group">
          <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-espresso/5">
            <Image
              src="/assets/hero/pizza-pull.png"
              alt="Birthday Parties & Pet-Friendly Celebrations"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
          <div className="pt-6 pb-2 px-2">
            <h3 className="font-script text-3xl sm:text-4xl font-bold text-espresso">
              Birthday &amp; Pet-Friendly Parties
            </h3>
            <p className="mt-2 text-espresso/75 leading-relaxed">
              Host cozy, 100% pure veg celebrations at our Bajaj Nagar cafe—bring your friends and even your furry companions!
            </p>
          </div>
        </div>

        {/* Card 3: Wide Horizontal Card - Custom Bulk Boxes */}
        <div className="md:col-span-2 rounded-[28px] p-5 sm:p-7 bg-white/75 backdrop-blur-md border border-espresso/10 shadow-sm hover:shadow-glass transition-all grid grid-cols-1 lg:grid-cols-12 gap-6 items-center group">
          <div className="lg:col-span-7 relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-espresso/5">
            <Image
              src="/assets/menu/margherita-pizza.png"
              alt="Custom Pizza, Burger & Snack Boxes"
              fill
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
          <div className="lg:col-span-5 px-2 flex flex-col items-start">
            <span className="text-xs font-bold uppercase tracking-wider text-basil bg-basil/10 px-3 py-1 rounded-full">
              100% Pure Veg Catering
            </span>
            <h3 className="mt-3 font-script text-4xl sm:text-5xl font-bold text-espresso">
              Custom Party &amp; Corporate Boxes
            </h3>
            <p className="mt-3 text-espresso/75 leading-relaxed text-base sm:text-lg">
              Choose your mix of homemade-base pizzas, veg burgers, sandwiches, and crispy cheese nuggets. Zero middleman markups.
            </p>
            <button
              type="button"
              id="events-inquiry-btn"
              onClick={() => setIsInquiryModalOpen(true)}
              className="mt-6 bg-terracotta text-white px-7 py-3.5 rounded-full font-semibold shadow-pill hover:bg-terracottaHover hover:scale-105 transition-all"
            >
              Request Bulk / Party Quote
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

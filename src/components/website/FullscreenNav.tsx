
import React from 'react';
import { WebsiteLink as Link } from './NextShim';
import { useCart } from '../../context/WebsiteCartContext';

export default function FullscreenNav({ onOpenBlueprint }: { onOpenBlueprint: () => void }) {
  const { isNavOpen, setIsNavOpen, setIsOrderModalOpen } = useCart();

  const handleClose = () => {
    setIsNavOpen(false);
  };

  return (
    <div
      id="fullscreen-nav"
      className={`fixed inset-0 z-40 bg-espressoDark text-cream flex flex-col justify-between p-8 sm:p-16 ${
        isNavOpen ? 'open' : ''
      }`}
    >
      <div className="max-w-7xl w-full mx-auto pt-20 flex flex-col gap-6">
        <p className="font-script text-2xl text-cream/70">Navigation</p>
        <nav className="flex flex-col gap-4">
          <Link
            href="#menu"
            onClick={handleClose}
            className="group font-script text-6xl sm:text-8xl font-bold tracking-tight flex items-center gap-4 hover:translate-x-4 transition-transform duration-300"
          >
            <span>Menu</span>
            <span className="text-4xl sm:text-6xl group-hover:translate-x-2 group-hover:-translate-y-2 transition-transform">↗</span>
          </Link>
          <Link
            href="#story"
            onClick={handleClose}
            className="group font-script text-5xl sm:text-7xl font-bold tracking-tight text-cream/90 flex items-center gap-4 hover:translate-x-4 transition-transform duration-300"
          >
            <span>Our Story</span>
            <span className="text-3xl sm:text-5xl group-hover:translate-x-2 group-hover:-translate-y-2 transition-transform">↗</span>
          </Link>
          <Link
            href="#contact"
            onClick={handleClose}
            className="group font-script text-5xl sm:text-7xl font-bold tracking-tight flex items-center gap-4 hover:translate-x-4 transition-transform duration-300"
          >
            <span>Visit Us (Bajaj Nagar)</span>
            <span className="text-3xl sm:text-5xl group-hover:translate-x-2 group-hover:-translate-y-2 transition-transform">↗</span>
          </Link>
          <Link
            href="#events"
            onClick={handleClose}
            className="group font-script text-4xl sm:text-6xl font-bold tracking-tight text-cream/80 flex items-center gap-4 hover:translate-x-4 transition-transform duration-300"
          >
            <span>Party &amp; VNIT Bulk Orders</span>
            <span className="text-2xl sm:text-4xl group-hover:translate-x-2 group-hover:-translate-y-2 transition-transform">↗</span>
          </Link>
        </nav>
      </div>

      <div className="max-w-7xl w-full mx-auto border-t border-cream/15 pt-6 flex flex-wrap items-center justify-between gap-4 text-sm text-cream/70">
        <div>Open Daily • 9:00 AM – 11:00 PM • Bajaj Nagar, Nagpur</div>
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => {
              handleClose();
              setIsOrderModalOpen(true);
            }}
            className="underline hover:text-cream"
          >
            Start an Online Order
          </button>
          <Link
            href="/admin/login"
            onClick={handleClose}
            className="underline hover:text-cream"
          >
            Staff POS Portal
          </Link>
        </div>
      </div>
    </div>
  );
}

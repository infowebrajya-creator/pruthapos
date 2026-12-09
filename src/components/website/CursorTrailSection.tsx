
import React, { useRef, useState } from 'react';
import { WebsiteLink as Link } from './NextShim';

const TRAIL_IMAGES = [
  '/assets/trail/trail-1.webp',
  '/assets/trail/trail-2.webp',
  '/assets/trail/trail-3.webp',
  '/assets/trail/trail-4.webp',
  '/assets/trail/trail-5.webp',
  '/assets/trail/trail-6.webp',
  '/assets/trail/trail-7.webp',
  '/assets/trail/trail-8.webp',
];

export default function CursorTrailSection() {
  const stageRef = useRef<HTMLDivElement>(null);
  const trailLayerRef = useRef<HTMLDivElement>(null);
  const lastCoordRef = useRef<{ x: number; y: number } | null>(null);
  const trailIndexRef = useRef<number>(0);
  const [isDemoRunning, setIsDemoRunning] = useState(false);
  const demoIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const spawnTrailCard = (x: number, y: number, dx: number, dy: number) => {
    if (!trailLayerRef.current) return;
    const card = document.createElement('div');
    const imgUrl = TRAIL_IMAGES[trailIndexRef.current % TRAIL_IMAGES.length];
    trailIndexRef.current += 1;

    const startRot = ((Math.random() - 0.5) * 20).toFixed(1) + 'deg';
    const endRot = ((Math.random() - 0.5) * 16).toFixed(1) + 'deg';
    const driftX = Math.max(-45, Math.min(45, dx * 0.65)).toFixed(1) + 'px';
    const driftY = Math.max(-45, Math.min(45, dy * 0.65)).toFixed(1) + 'px';

    card.className =
      'trail-spawn-card w-32 h-44 sm:w-40 sm:h-52 rounded-2xl p-2 bg-white/75 backdrop-blur-md border border-white/80 shadow-glass';
    card.style.left = `${x}px`;
    card.style.top = `${y}px`;
    card.style.setProperty('--start-rot', startRot);
    card.style.setProperty('--end-rot', endRot);
    card.style.setProperty('--dx', driftX);
    card.style.setProperty('--dy', driftY);

    const img = document.createElement('img');
    img.src = imgUrl;
    img.alt = 'Coffee moment';
    img.className = 'w-full h-full object-cover rounded-xl pointer-events-none';
    card.appendChild(img);

    trailLayerRef.current.appendChild(card);
    setTimeout(() => {
      if (card.parentNode) card.parentNode.removeChild(card);
    }, 1150);
  };

  const handlePointerMove = (clientX: number, clientY: number) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    if (!lastCoordRef.current) {
      lastCoordRef.current = { x, y };
      spawnTrailCard(x, y, 0, 0);
      return;
    }

    const dx = x - lastCoordRef.current.x;
    const dy = y - lastCoordRef.current.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 48) {
      spawnTrailCard(x, y, dx, dy);
      lastCoordRef.current = { x, y };
    }
  };

  const toggleAutoDemo = () => {
    if (demoIntervalRef.current) {
      clearInterval(demoIntervalRef.current);
      demoIntervalRef.current = null;
      setIsDemoRunning(false);
      return;
    }

    if (!stageRef.current) return;
    setIsDemoRunning(true);
    let step = 0;
    const rect = stageRef.current.getBoundingClientRect();

    demoIntervalRef.current = setInterval(() => {
      step += 1;
      const angle = step * 0.55;
      const cx = rect.width * 0.5 + Math.cos(angle) * (rect.width * 0.28);
      const cy = rect.height * 0.5 + Math.sin(angle * 1.3) * (rect.height * 0.26);
      spawnTrailCard(cx, cy, Math.cos(angle) * 28, Math.sin(angle) * 28);
      if (step >= 16) {
        if (demoIntervalRef.current) {
          clearInterval(demoIntervalRef.current);
          demoIntervalRef.current = null;
        }
        setIsDemoRunning(false);
      }
    }, 125);
  };

  return (
    <section id="cursor-trail-section" className="py-10 sm:py-12 px-4 sm:px-10 max-w-7xl mx-auto">
      <div
        id="trail-stage"
        ref={stageRef}
        onMouseMove={(e) => handlePointerMove(e.clientX, e.clientY)}
        onTouchMove={(e) => {
          if (e.touches && e.touches[0]) {
            handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
          }
        }}
        className="relative w-full min-h-[300px] sm:min-h-[480px] bg-cream rounded-[28px] sm:rounded-[32px] border border-espresso/15 shadow-inner overflow-hidden cursor-crosshair flex flex-col items-center justify-center text-center p-5 sm:p-6 select-none touch-pan-y"
      >
        {/* Layer where cursor trail cards spawn */}
        <div id="trail-cards-layer" ref={trailLayerRef} className="absolute inset-0 pointer-events-none z-10 overflow-hidden" />

        {/* Foreground Content */}
        <div className="relative z-20 max-w-xl mx-auto pointer-events-auto">
          <span className="inline-block font-script text-2xl sm:text-3xl text-espresso/80 bg-white/70 backdrop-blur-md px-5 py-1 rounded-full border border-white/60 shadow-sm">
            Move your cursor!
          </span>
          <h2 className="mt-4 font-script text-5xl sm:text-7xl font-bold text-espresso leading-tight">
            What are you in the mood for?
          </h2>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="#menu"
              className="bg-espresso text-cream px-7 py-3 rounded-full font-medium shadow-pill hover:bg-espressoHover hover:scale-105 transition-all"
            >
              See the Menu
            </Link>
            <Link
              href="#contact"
              className="bg-white text-espresso px-7 py-3 rounded-full font-medium shadow-md border border-espresso/10 hover:bg-white/90 hover:scale-105 transition-all"
            >
              Find Us
            </Link>
            <button
              type="button"
              id="demo-trail-btn"
              onClick={toggleAutoDemo}
              className="bg-white/70 backdrop-blur-md text-espresso/80 text-xs font-medium px-4 py-2 rounded-full border border-espresso/15 hover:bg-white transition-all"
            >
              {isDemoRunning ? '⏹ Stop Demo' : '✨ Auto-Play Trail Demo'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}


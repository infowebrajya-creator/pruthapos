import React, { useEffect } from "react";
import { CartProvider, useCart, WebsiteMenuItem as MenuItem } from "../../context/WebsiteCartContext";
import Header from "./Header";
import FullscreenNav from "./FullscreenNav";
import HeroSection from "./HeroSection";
import StorySection from "./StorySection";
import CursorTrailSection from "./CursorTrailSection";
import MenuSection from "./MenuSection";
import EventsSection from "./EventsSection";
import ContactSection from "./ContactSection";
import Footer from "./Footer";
import MobileBottomBar from "./MobileBottomBar";
import OrderModal from "./OrderModal";
import InquiryModal from "./InquiryModal";
import ContactModal from "./ContactModal";
import HoursModal from "./HoursModal";
import Toast from "./Toast";

function WebsiteLayout({ menuItems }: { menuItems: MenuItem[] }) {
  const { siteConfig } = useCart();

  return (
    <div className="website-root font-sans antialiased min-h-screen">
      <Header />
      <FullscreenNav onOpenBlueprint={() => {}} />

      {siteConfig.announcementText && (
        <div className="bg-terracotta text-white text-xs sm:text-sm font-semibold text-center py-2 px-4 pt-20 sm:pt-24">
          {siteConfig.announcementText}
        </div>
      )}

      <main>
        <HeroSection />
        <StorySection />
        <CursorTrailSection />
        <MenuSection initialItems={menuItems} />
        {siteConfig.showCateringSection && <EventsSection />}
        <ContactSection />
      </main>

      <Footer onOpenBlueprint={() => {}} />
      <MobileBottomBar />

      <OrderModal quickAddItems={menuItems} />
      <InquiryModal />
      <ContactModal />
      <HoursModal />
      <Toast />
    </div>
  );
}

export default function ClientPageWrapper({
  menuItems,
  tableNumber = "",
}: {
  menuItems: MenuItem[];
  tableNumber?: string;
}) {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          }
        });
      },
      { threshold: 0.12 }
    );

    document.querySelectorAll(".reveal-on-scroll").forEach((el) => observer.observe(el));

    // When opened via QR (/menu or /table/:id), jump straight to the menu section
    const path = typeof window !== "undefined" ? window.location.pathname : "";
    if (tableNumber || path.startsWith("/menu") || path.startsWith("/table")) {
      const menuEl = document.getElementById("menu");
      if (menuEl) {
        setTimeout(() => menuEl.scrollIntoView({ behavior: "smooth" }), 150);
      }
    }

    return () => observer.disconnect();
  }, [tableNumber]);

  return (
    <CartProvider initialTableNumber={tableNumber}>
      <WebsiteLayout menuItems={menuItems} />
    </CartProvider>
  );
}

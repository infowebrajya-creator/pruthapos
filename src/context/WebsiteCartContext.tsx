import React, { createContext, useContext, useState, useEffect } from "react";
import { LocalDB } from "../lib/db";

export interface SiteConfig {
  name: string;
  contactNumber: string;
  ownerWhatsApp: string;
  address: string;
  businessHours: string;
  instagramUrl: string;
  googleMapsUrl: string;
  badgeText: string;
  heroTitle: string;
  heroSubtitle: string;
  announcementText: string;
  storyTitle: string;
  storyBody: string;
  email: string;
  instagramHandle: string;
  allowOnlineOrders: boolean;
  allowQrOrders: boolean;
  showCateringSection: boolean;
}

export interface WebsiteMenuItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  price: number;
  imageUrl: string;
  description?: string | null;
  isAvailable: boolean;
  sortOrder: number;
}

export interface WebsiteCartItem {
  item: WebsiteMenuItem;
  quantity: number;
}

interface ToastState {
  message: string;
  visible: boolean;
}

interface CartContextType {
  cart: Record<string, WebsiteCartItem>;
  addToCart: (item: WebsiteMenuItem, silent?: boolean) => void;
  decrementItem: (title: string) => void;
  removeItem: (title: string) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
  tax: number;
  total: number;
  toast: ToastState;
  showToast: (msg: string) => void;
  isOrderModalOpen: boolean;
  setIsOrderModalOpen: (open: boolean) => void;
  isInquiryModalOpen: boolean;
  setIsInquiryModalOpen: (open: boolean) => void;
  contactModalType: "Whatsapp" | "Email" | "Number" | null;
  setContactModalType: (type: "Whatsapp" | "Email" | "Number" | null) => void;
  isHoursModalOpen: boolean;
  setIsHoursModalOpen: (open: boolean) => void;
  isNavOpen: boolean;
  setIsNavOpen: (open: boolean) => void;
  activeCategory: string;
  setActiveCategory: (cat: string) => void;
  tableNumber: string;
  setTableNumber: (table: string) => void;
  siteConfig: SiteConfig;
}

function buildSiteConfig(raw: any): SiteConfig {
  const wc = raw?.websiteConfig || {};
  return {
    name: raw?.name || "Prutha's Cafe",
    contactNumber: raw?.contactNumber || "+91 84119 03756",
    ownerWhatsApp: raw?.ownerWhatsApp || raw?.contactNumber || "+91 84119 03756",
    address: raw?.address || "Shop No. 3, Raghokul Building, Central Bazar Road, Bajaj Nagar, Nagpur – 440010",
    businessHours: raw?.businessHours || "9:00 AM – 11:00 PM Daily",
    instagramUrl: raw?.instagramUrl || "https://instagram.com/pruthaofficial",
    googleMapsUrl: raw?.googleMapsUrl || "",
    badgeText: wc.badgeText ?? "100% Pure Veg",
    heroTitle: wc.heroTitle || "Bajaj Nagar's Coziest Pure Veg Pizzeria & Cafe",
    heroSubtitle: wc.heroSubtitle || "Homemade-base pizzas, crispy veg burgers, cheese corn nuggets & thick shakes — 5 mins from VNIT.",
    announcementText: wc.announcementText || "",
    storyTitle: wc.storyTitle || "Crafted with Love by Chef Prutha",
    storyBody: wc.storyBody || "",
    email: wc.email || "hello@pruthacafe.com",
    instagramHandle: wc.instagramHandle || "@pruthaofficial",
    allowOnlineOrders: wc.allowOnlineOrders !== false,
    allowQrOrders: wc.allowQrOrders !== false,
    showCateringSection: wc.showCateringSection !== false,
  };
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({
  children,
  initialTableNumber = "",
}: {
  children: React.ReactNode;
  initialTableNumber?: string;
}) {
  const [cart, setCart] = useState<Record<string, WebsiteCartItem>>({});
  const [toast, setToast] = useState<ToastState>({ message: "", visible: false });
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isInquiryModalOpen, setIsInquiryModalOpen] = useState(false);
  const [contactModalType, setContactModalType] = useState<"Whatsapp" | "Email" | "Number" | null>(null);
  const [isHoursModalOpen, setIsHoursModalOpen] = useState(false);
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState("All");
  const [tableNumber, setTableNumber] = useState(initialTableNumber);
  const [siteConfig, setSiteConfig] = useState<SiteConfig>(() => buildSiteConfig(LocalDB.getSettings()));

  useEffect(() => {
    const syncLocal = () => setSiteConfig(buildSiteConfig(LocalDB.getSettings()));
    window.addEventListener("storage", syncLocal);
    if (window.location.protocol.startsWith("http")) {
      fetch("/api/pos/settings")
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data && data.name) setSiteConfig(buildSiteConfig(data));
        })
        .catch(() => {});
    }
    return () => window.removeEventListener("storage", syncLocal);
  }, []);

  useEffect(() => {
    if (initialTableNumber) {
      setTableNumber(initialTableNumber);
    }
  }, [initialTableNumber]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("prutha_cart");
      if (stored) {
        setCart(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to parse cart from localStorage", e);
    }
  }, []);

  const saveCart = (newCart: Record<string, WebsiteCartItem>) => {
    setCart(newCart);
    try {
      localStorage.setItem("prutha_cart", JSON.stringify(newCart));
    } catch (e) {
      console.error("Failed to save cart to localStorage", e);
    }
  };

  const showToast = (message: string) => {
    setToast({ message, visible: true });
    setTimeout(() => {
      setToast({ message: "", visible: false });
    }, 2800);
  };

  const addToCart = (item: WebsiteMenuItem, silent = false) => {
    const next = { ...cart };
    if (next[item.title]) {
      next[item.title] = {
        ...next[item.title],
        quantity: next[item.title].quantity + 1,
      };
    } else {
      next[item.title] = {
        item,
        quantity: 1,
      };
    }
    saveCart(next);
    if (!silent) {
      showToast(`Added ${item.title} to your order!`);
    }
  };

  const decrementItem = (title: string) => {
    const next = { ...cart };
    if (!next[title]) return;
    if (next[title].quantity > 1) {
      next[title] = {
        ...next[title],
        quantity: next[title].quantity - 1,
      };
    } else {
      delete next[title];
    }
    saveCart(next);
  };

  const removeItem = (title: string) => {
    const next = { ...cart };
    delete next[title];
    saveCart(next);
  };

  const clearCart = () => {
    saveCart({});
  };

  const totalItems = Object.values<WebsiteCartItem>(cart).reduce((sum, entry) => sum + entry.quantity, 0);
  const subtotal = Object.values<WebsiteCartItem>(cart).reduce(
    (sum, entry) => sum + entry.item.price * entry.quantity,
    0
  );
  const tax = subtotal * 0.05;
  const total = subtotal + tax;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOrderModalOpen(false);
        setIsInquiryModalOpen(false);
        setContactModalType(null);
        setIsHoursModalOpen(false);
        setIsNavOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        decrementItem,
        removeItem,
        clearCart,
        totalItems,
        subtotal,
        tax,
        total,
        toast,
        showToast,
        isOrderModalOpen,
        setIsOrderModalOpen,
        isInquiryModalOpen,
        setIsInquiryModalOpen,
        contactModalType,
        setContactModalType,
        isHoursModalOpen,
        setIsHoursModalOpen,
        isNavOpen,
        setIsNavOpen,
        activeCategory,
        setActiveCategory,
        tableNumber,
        setTableNumber,
        siteConfig,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}

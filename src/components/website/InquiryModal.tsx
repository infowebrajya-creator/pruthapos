
import React, { useState } from 'react';
import { useCart } from '../../context/WebsiteCartContext';
import { LocalDB } from '../../lib/db';

const PREFERRED_ITEM_OPTIONS = [
  'Homemade-Base Pizzas',
  'Veg Burgers & Sandwiches',
  'Cheese Corn Nuggets & Snack Boxes',
  'Thick Shakes & Cold Coffee',
];

export default function InquiryModal() {
  const { isInquiryModalOpen, setIsInquiryModalOpen, showToast } = useCart();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventType, setEventType] = useState('VNIT / College Fest Bulk Order');
  const [guestCount, setGuestCount] = useState('');
  const [selectedItems, setSelectedItems] = useState<string[]>(['Homemade-Base Pizzas']);
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isInquiryModalOpen) return null;

  const toggleItem = (item: string) => {
    setSelectedItems((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const preferredItems = selectedItems.join(', ');
      LocalDB.addCateringInquiry({
        name: name.trim(),
        phone: phone.trim() || undefined,
        email: email.trim() || undefined,
        eventType,
        eventDate: eventDate || undefined,
        guestCount: guestCount ? parseInt(guestCount, 10) : undefined,
        preferredItems: preferredItems || undefined,
        message: message.trim() || undefined,
      });

      setIsInquiryModalOpen(false);
      showToast("Bulk/Party inquiry received! Chef Prutha's team will WhatsApp you shortly.");
      setName('');
      setPhone('');
      setEmail('');
      setEventDate('');
      setGuestCount('');
      setMessage('');
    } catch (err) {
      console.error(err);
      showToast('Could not submit inquiry. Please try again or WhatsApp +91 84119 03756.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="inquiry-modal-title"
      className="fixed inset-0 z-50 bg-espressoDark/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 transition-opacity duration-200"
    >
      <div className="bg-cream text-espresso border border-espresso/15 rounded-t-[28px] sm:rounded-[28px] max-w-2xl w-full max-h-[92vh] overflow-y-auto p-5 sm:p-8 shadow-2xl relative">
        <button
          type="button"
          onClick={() => setIsInquiryModalOpen(false)}
          aria-label="Close dialog"
          className="absolute top-5 right-5 w-9 h-9 rounded-full bg-espresso text-cream flex items-center justify-center hover:bg-espressoHover transition-transform active:scale-95"
        >
          ✕
        </button>

        <span className="font-script text-2xl text-terracotta font-bold">
          Party, Bulk &amp; VNIT Fest Orders
        </span>
        <h3 id="inquiry-modal-title" className="font-script text-4xl font-bold text-espresso">
          Get a Custom Bulk Quote
        </h3>
        <p className="mt-1 text-sm text-espresso/75">
          100% Pure Vegetarian • Direct kitchen pricing with zero aggregator commission.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-espresso/75 mb-1">
                Your Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rohan Deshmukh"
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-espresso/15 text-base sm:text-sm focus:outline-none focus:border-terracotta"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-espresso/75 mb-1">
                Phone / WhatsApp *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98XXX XXXXX"
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-espresso/15 text-base sm:text-sm focus:outline-none focus:border-terracotta"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-espresso/75 mb-1">
                Event Date
              </label>
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-espresso/15 text-base sm:text-sm focus:outline-none focus:border-terracotta"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-espresso/75 mb-1">
                Guest Count
              </label>
              <input
                type="number"
                min="5"
                value={guestCount}
                onChange={(e) => setGuestCount(e.target.value)}
                placeholder="e.g. 25"
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-espresso/15 text-base sm:text-sm focus:outline-none focus:border-terracotta"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-espresso/75 mb-1">
                Event Type
              </label>
              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white border border-espresso/15 text-base sm:text-sm focus:outline-none focus:border-terracotta"
              >
                <option value="VNIT / College Fest Bulk Order">VNIT / College Fest</option>
                <option value="Birthday Party">Birthday Party</option>
                <option value="Corporate Bulk Order">Corporate Bulk Order</option>
                <option value="Pet-Friendly Gathering">Pet-Friendly Meetup</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-espresso/75 mb-1.5">
              Preferred Items (Pizza / Burger / Snack Boxes)
            </label>
            <div className="flex flex-wrap gap-2">
              {PREFERRED_ITEM_OPTIONS.map((item) => {
                const active = selectedItems.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleItem(item)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all ${
                      active
                        ? 'bg-basil text-white border-basil'
                        : 'bg-white text-espresso border-espresso/15 hover:border-espresso/40'
                    }`}
                  >
                    {active ? '✓ ' : '+ '}
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-espresso/75 mb-1">
              Additional Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us about spice preferences, delivery time in Bajaj Nagar / VNIT, or custom combos..."
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-espresso/15 text-base sm:text-sm focus:outline-none focus:border-terracotta"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-terracotta text-white py-3.5 rounded-full font-semibold text-sm shadow-pill hover:bg-terracottaHover transition-all disabled:opacity-50"
          >
            {isSubmitting ? 'Sending Inquiry...' : 'Submit Party / Bulk Order Inquiry'}
          </button>
        </form>
      </div>
    </div>
  );
}

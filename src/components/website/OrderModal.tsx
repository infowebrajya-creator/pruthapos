
import React, { useState } from 'react';
import { WebsiteImage as Image } from './NextShim';
import { useCart, WebsiteCartItem, WebsiteMenuItem as MenuItem } from '../../context/WebsiteCartContext';
import { LocalDB } from '../../lib/db';
import { navigateTo } from '../../lib/router';

interface OrderModalProps {
  quickAddItems: MenuItem[];
}

export default function OrderModal({ quickAddItems }: OrderModalProps) {
  const {
    cart,
    addToCart,
    decrementItem,
    removeItem,
    clearCart,
    totalItems,
    subtotal,
    tax,
    total,
    isOrderModalOpen,
    setIsOrderModalOpen,
    showToast,
    tableNumber,
    siteConfig,
  } = useCart();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [orderMode, setOrderMode] = useState<'dine-in' | 'takeaway'>(tableNumber ? 'dine-in' : 'takeaway');
  const [manualTable, setManualTable] = useState(tableNumber || '');
  const [paymentMethod, setPaymentMethod] = useState<'UPI_QR' | 'STORE_PICKUP'>('STORE_PICKUP');
  const [showUpiQrStep, setShowUpiQrStep] = useState(false);
  const [utrNumber, setUtrNumber] = useState('');
  const [autoDetectStatus, setAutoDetectStatus] = useState<'idle' | 'listening' | 'matched'>('idle');
  const [upiSettings, setUpiSettings] = useState(() => {
    const s = LocalDB.getSettings();
    return {
      upiId: s.upiId || '',
      upiMerchantName: s.upiMerchantName || s.name || "Prutha's Cafe",
      requireUpiForWebsiteOrders: Boolean(s.requireUpiForWebsiteOrders),
    };
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  React.useEffect(() => {
    if (tableNumber) {
      setOrderMode('dine-in');
      setManualTable(tableNumber);
    }
  }, [tableNumber]);

  React.useEffect(() => {
    if (!isOrderModalOpen) {
      setShowUpiQrStep(false);
      return;
    }
    const local = LocalDB.getSettings();
    const localUpiId = (local.upiId || '').trim();
    setUpiSettings({
      upiId: localUpiId,
      upiMerchantName: local.upiMerchantName || local.name || "Prutha's Cafe",
      requireUpiForWebsiteOrders: Boolean(local.requireUpiForWebsiteOrders),
    });
    if (localUpiId.includes('@')) {
      setPaymentMethod('UPI_QR');
    }

    if (window.location.protocol.startsWith('http')) {
      fetch('/api/pos/settings')
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (!data) return;
          const remoteUpiId = (data.upiId || '').trim();
          const effectiveUpiId = remoteUpiId || localUpiId;
          setUpiSettings({
            upiId: effectiveUpiId,
            upiMerchantName: data.upiMerchantName || local.upiMerchantName || "Prutha's Cafe",
            requireUpiForWebsiteOrders: Boolean(
              data.requireUpiForWebsiteOrders ?? local.requireUpiForWebsiteOrders
            ),
          });
          if (effectiveUpiId.includes('@')) {
            setPaymentMethod('UPI_QR');
          }
        })
        .catch(() => {});
    }
  }, [isOrderModalOpen]);

  const entries = Object.values<WebsiteCartItem>(cart);
  const hasUpiConfigured = Boolean(upiSettings.upiId && upiSettings.upiId.includes('@'));
  const upiUri = hasUpiConfigured
    ? `upi://pay?pa=${encodeURIComponent(upiSettings.upiId)}&pn=${encodeURIComponent(upiSettings.upiMerchantName)}&am=${total.toFixed(2)}&cu=INR&tn=${encodeURIComponent(`PruthaCafe-${customerName.trim() || 'Order'}`)}`
    : '';
  const upiQrUrl = upiUri
    ? `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(upiUri)}&qzone=1`
    : '';

  const finalizeOrderSubmission = async (overrideUtr?: string, autoVerified = false) => {
    const activeTable = (tableNumber || manualTable).trim();
    const finalUtr = (overrideUtr ?? utrNumber).trim();

    setIsSubmitting(true);
    try {
      const orderItems = entries.map((entry) => ({
        menuItemId: entry.item.id,
        name: entry.item.title,
        price: entry.item.price,
        quantity: entry.quantity,
      }));

      const order = await LocalDB.apiAddOrder({
        customerName: customerName.trim(),
        phoneNumber: customerPhone.trim(),
        email: customerEmail.trim() || 'guest@pruthacafe.com',
        orderType: orderMode,
        tableNumber: orderMode === 'dine-in' ? activeTable : undefined,
        items: orderItems,
        subtotal: parseFloat(subtotal.toFixed(2)),
        gst: parseFloat(tax.toFixed(2)),
        packagingCharge: 0,
        discountAmount: 0,
        grandTotal: parseFloat(total.toFixed(2)),
        paymentStatus: autoVerified ? 'Paid' : 'Pending',
        paymentMethod: paymentMethod === 'UPI_QR' ? (autoVerified ? 'UPI QR (Auto-Verified)' : 'UPI QR') : orderMode === 'dine-in' ? 'Pay at Table' : 'Pay at Pickup',
        transactionReference: paymentMethod === 'UPI_QR' ? finalUtr : undefined,
        orderStatus: 'New Order',
        source: orderMode === 'dine-in' ? 'QR' : 'ONLINE',
        billedBy: orderMode === 'dine-in' ? `QR Table ${activeTable}` : 'Website Storefront',
        specialInstructions: notes.trim() || undefined,
      });

      clearCart();
      setUtrNumber('');
      setShowUpiQrStep(false);
      setAutoDetectStatus('idle');
      setIsOrderModalOpen(false);
      showToast(
        autoVerified
          ? `Payment verified! Order #${order.id} sent to kitchen.`
          : `Order #${order.id} placed! Sent straight to the kitchen.`
      );
      navigateTo(`/order/${encodeURIComponent(order.id)}`);
    } catch {
      showToast('Something went wrong placing your order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  React.useEffect(() => {
    if (!isOrderModalOpen || !showUpiQrStep || !hasUpiConfigured || total <= 0 || !window.location.protocol.startsWith('http')) {
      setAutoDetectStatus('idle');
      return;
    }
    setAutoDetectStatus('listening');
    let stopped = false;

    const pollPayment = async () => {
      try {
        const res = await fetch(`/api/pos/upi-auto-detect?amount=${encodeURIComponent(total.toFixed(2))}`);
        if (!res.ok || stopped) return;
        const data = await res.json();
        if (data?.matched && data.utr && !stopped) {
          stopped = true;
          setAutoDetectStatus('matched');
          setUtrNumber(data.utr);
          await fetch('/api/pos/upi-auto-detect/claim', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: data.id, utr: data.utr }),
          }).catch(() => {});
          await finalizeOrderSubmission(data.utr, true);
        }
      } catch {
        // ignore transient network errors
      }
    };

    const interval = setInterval(pollPayment, 2500);
    return () => {
      stopped = true;
      clearInterval(interval);
    };
  }, [isOrderModalOpen, showUpiQrStep, hasUpiConfigured, total]);

  if (!isOrderModalOpen) return null;

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (orderMode === 'takeaway' && !siteConfig.allowOnlineOrders) {
      showToast('Website takeaway ordering is currently paused. Please call us or visit the cafe.');
      return;
    }
    if (orderMode === 'dine-in' && !siteConfig.allowQrOrders) {
      showToast('QR table ordering is currently paused. Please order with our staff.');
      return;
    }
    if (entries.length === 0) {
      showToast('Please add at least one item to your order.');
      return;
    }
    if (!customerName.trim()) {
      showToast('Please enter your name.');
      return;
    }
    const cleanPhone = customerPhone.replace(/\D/g, '');
    if (orderMode === 'takeaway' && cleanPhone.length < 10) {
      showToast('Please enter a valid 10-digit mobile number.');
      return;
    }

    const activeTable = (tableNumber || manualTable).trim();
    if (orderMode === 'dine-in' && !activeTable) {
      showToast('Please enter your Table Number for Dine-in.');
      return;
    }

    if (paymentMethod === 'UPI_QR' && hasUpiConfigured && !showUpiQrStep) {
      setShowUpiQrStep(true);
      return;
    }

    if (paymentMethod === 'UPI_QR' && hasUpiConfigured && utrNumber.trim().length < 6) {
      showToast('Please enter your UPI Transaction / UTR Reference ID (at least 6 characters).');
      return;
    }

    await finalizeOrderSubmission();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-modal-title"
      className="fixed inset-0 z-50 bg-espressoDark/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 transition-opacity duration-200"
    >
      <div className="bg-cream text-espresso border border-espresso/15 rounded-t-[28px] sm:rounded-[28px] max-w-2xl w-full max-h-[92vh] overflow-y-auto p-5 sm:p-8 shadow-2xl relative">
        <button
          type="button"
          onClick={() => setIsOrderModalOpen(false)}
          aria-label="Close dialog"
          className="absolute top-5 right-5 w-9 h-9 rounded-full bg-espresso text-cream flex items-center justify-center hover:bg-espressoHover transition-transform active:scale-95"
        >
          ✕
        </button>

        <span className="font-script text-2xl text-terracotta font-bold">100% Pure Veg • Zero Commission</span>
        <h3 id="order-modal-title" className="font-script text-4xl font-bold text-espresso">
          Order Ahead at Prutha&apos;s Cafe
        </h3>

        {entries.length === 0 ? (
          <div className="my-6 p-6 rounded-2xl bg-white/60 border border-espresso/10 text-center">
            <p className="text-espresso/75 text-base">Your cup tray is currently empty.</p>
            <p className="text-xs text-espresso/60 mt-1">Tap any drink or pastry below to add it to your order:</p>
          </div>
        ) : (
          <div className="space-y-3 my-5">
            {entries.map(({ item, quantity }) => (
              <div
                key={item.title}
                className="flex items-center justify-between bg-white/80 p-3.5 rounded-2xl border border-espresso/10 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-espresso/5 flex-shrink-0">
                    <Image src={item.imageUrl} alt={item.title} fill className="object-cover" />
                  </div>
                  <div>
                    <span className="font-script text-2xl font-bold leading-tight block">{item.title}</span>
                    <span className="text-xs text-espresso/60 font-semibold">
                      ₹{item.price.toFixed(0)} each • ₹{(item.price * quantity).toFixed(0)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex items-center border border-espresso/20 rounded-full bg-cream/70 px-2 py-1">
                    <button
                      type="button"
                      onClick={() => decrementItem(item.title)}
                      className="w-6 h-6 rounded-full hover:bg-espresso/10 flex items-center justify-center font-bold text-sm text-espresso"
                    >
                      –
                    </button>
                    <span className="mx-2 text-sm font-bold min-w-[16px] text-center">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => addToCart(item, true)}
                      className="w-6 h-6 rounded-full hover:bg-espresso/10 flex items-center justify-center font-bold text-sm text-espresso"
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.title)}
                    className="text-xs text-red-600 hover:text-red-800 p-1.5"
                    title="Remove item"
                  >
                    🗑
                  </button>
                </div>
              </div>
            ))}

            {/* Price Breakdown */}
            <div className="bg-white/60 p-4 rounded-2xl border border-espresso/10 space-y-1.5 text-sm">
              <div className="flex justify-between text-espresso/70">
                <span>Subtotal ({totalItems} items)</span>
                <span>₹{subtotal.toFixed(0)}</span>
              </div>
              <div className="flex justify-between text-espresso/70">
                <span>GST (5%)</span>
                <span>₹{tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-espresso pt-1.5 border-t border-espresso/10">
                <span>Order Total</span>
                <span className="font-script text-2xl">₹{total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        )}

        {/* Quick Add Suggestions */}
        <div className="my-5">
          <p className="text-xs font-semibold text-espresso/60 uppercase tracking-wider mb-2">Quick Add to Tray</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {quickAddItems.slice(0, 6).map((item) => (
              <button
                key={item.slug}
                type="button"
                onClick={() => addToCart(item)}
                className="text-left p-2.5 rounded-2xl bg-white/70 hover:bg-white border border-espresso/10 transition-all hover:scale-[1.02] flex flex-col justify-between"
              >
                <div className="font-script text-xl font-bold truncate">{item.title}</div>
                <div className="text-xs text-espresso/60 font-semibold">₹{item.price.toFixed(0)} • + Add</div>
              </button>
            ))}
          </div>
        </div>

        {/* Customer & Checkout Form */}
        <form onSubmit={handleSubmitOrder} className="space-y-3 pt-2 border-t border-espresso/10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-espresso/60 uppercase tracking-wider">
              {orderMode === 'dine-in' ? 'Dine-in Table Details' : 'Pickup Details'}
            </p>
            <div className="inline-flex rounded-full bg-espresso/10 p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setOrderMode('dine-in')}
                className={`px-3 py-1 rounded-full transition-all ${
                  orderMode === 'dine-in' ? 'bg-espresso text-cream shadow-xs' : 'text-espresso/70'
                }`}
              >
                🍽️ Dine-in (QR)
              </button>
              <button
                type="button"
                onClick={() => setOrderMode('takeaway')}
                className={`px-3 py-1 rounded-full transition-all ${
                  orderMode === 'takeaway' ? 'bg-espresso text-cream shadow-xs' : 'text-espresso/70'
                }`}
              >
                🛍️ Takeaway
              </button>
            </div>
          </div>

          {orderMode === 'dine-in' && (
            <input
              type="text"
              required
              value={tableNumber || manualTable}
              onChange={(e) => setManualTable(e.target.value)}
              readOnly={Boolean(tableNumber)}
              placeholder="Table Number (e.g. 01, 02) *"
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-terracotta/40 text-base sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-terracotta/25"
            />
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Your Name *"
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-espresso/15 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-espresso/20"
            />
            <input
              type="tel"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="Mobile Phone (for pickup SMS)"
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-espresso/15 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-espresso/20"
            />
          </div>
          <input
            type="email"
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            placeholder="Email (for digital receipt)"
            className="w-full px-4 py-2.5 rounded-xl bg-white border border-espresso/15 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-espresso/20"
          />
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Kitchen notes (e.g. extra cheese, less spicy, Jain/no onion)"
            className="w-full px-4 py-2.5 rounded-xl bg-white border border-espresso/15 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-espresso/20"
          />

          <div className="pt-2">
            <p className="text-xs font-semibold text-espresso/60 uppercase tracking-wider mb-2">Payment Option</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {hasUpiConfigured && (
                <label
                  className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer transition-all ${
                    paymentMethod === 'UPI_QR'
                      ? 'border-espresso bg-white font-medium shadow-sm'
                      : 'border-espresso/15 bg-white/40'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'UPI_QR'}
                    onChange={() => setPaymentMethod('UPI_QR')}
                    className="accent-espresso"
                  />
                  <span className="text-xs sm:text-sm">Pay via UPI QR (Instant)</span>
                </label>
              )}

              {(!upiSettings.requireUpiForWebsiteOrders || !hasUpiConfigured || orderMode === 'dine-in') && (
                <label
                  className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer transition-all ${
                    paymentMethod === 'STORE_PICKUP'
                      ? 'border-espresso bg-white font-medium shadow-sm'
                      : 'border-espresso/15 bg-white/40'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'STORE_PICKUP'}
                    onChange={() => {
                      setPaymentMethod('STORE_PICKUP');
                      setShowUpiQrStep(false);
                    }}
                    className="accent-espresso"
                  />
                  <span className="text-xs sm:text-sm">
                    {orderMode === 'dine-in' ? 'Pay at Table (Cash / UPI)' : 'Pay at Counter (Pickup)'}
                  </span>
                </label>
              )}
            </div>
          </div>

          {showUpiQrStep && hasUpiConfigured && (
            <div className="p-4 rounded-2xl bg-white border-2 border-terracotta/40 text-center space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-terracotta">
                Scan &amp; Pay Exact Amount: ₹{total.toFixed(2)}
              </div>
              <div className="flex justify-center">
                <img
                  src={upiQrUrl}
                  alt="UPI Payment QR Code"
                  className="w-48 h-48 rounded-xl border border-espresso/10 bg-white p-2"
                />
              </div>
              <div className="text-xs text-espresso/75">
                Paying to <span className="font-bold">{upiSettings.upiMerchantName}</span> ({upiSettings.upiId})
              </div>
              <a
                href={upiUri}
                className="inline-block bg-espresso text-cream text-xs font-semibold px-4 py-2 rounded-full hover:bg-espressoHover transition-all"
              >
                Open UPI App (GPay / PhonePe / Paytm) ↗
              </a>

              {autoDetectStatus === 'listening' && (
                <div className="flex items-center justify-center gap-2 text-[11px] font-semibold text-basil bg-basil/10 px-3 py-1.5 rounded-full">
                  <span className="w-2 h-2 rounded-full bg-basil animate-ping" />
                  <span>Auto-detecting ₹{total.toFixed(2)} payment... (or enter UTR below)</span>
                </div>
              )}
              {autoDetectStatus === 'matched' && (
                <div className="text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-2 rounded-xl">
                  ✅ Payment Detected! Placing your order...
                </div>
              )}
              <div className="pt-2 text-left">
                <label className="block text-[11px] font-bold text-espresso/70 mb-1">
                  Enter 12-digit UPI / UTR Reference Number after payment *
                </label>
                <input
                  type="text"
                  required
                  value={utrNumber}
                  onChange={(e) => setUtrNumber(e.target.value)}
                  placeholder="e.g. 412345678901"
                  className="w-full px-4 py-2.5 rounded-xl bg-cream border border-espresso/20 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-terracotta/30"
                />
              </div>
            </div>
          )}

          <div className="mt-4 flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              disabled={isSubmitting || entries.length === 0}
              className="flex-1 bg-terracotta text-white py-3.5 rounded-full font-semibold shadow-pill hover:bg-terracottaHover disabled:opacity-50 transition-all flex items-center justify-center gap-2 text-sm sm:text-base"
            >
              {isSubmitting ? (
                <span>Sending to Kitchen...</span>
              ) : paymentMethod === 'UPI_QR' && hasUpiConfigured && !showUpiQrStep ? (
                <span>Proceed to UPI QR • ₹{total > 0 ? total.toFixed(2) : '0.00'}</span>
              ) : paymentMethod === 'UPI_QR' && showUpiQrStep ? (
                <span>Verify UTR &amp; Place Order • ₹{total.toFixed(2)}</span>
              ) : (
                <span>
                  Confirm {orderMode === 'dine-in' ? 'Table Order' : 'Pickup Order'} • ₹{total > 0 ? total.toFixed(2) : '0.00'}
                </span>
              )}
            </button>

            {entries.length > 0 && (
              <a
                href={`https://wa.me/918411903756?text=${encodeURIComponent(
                  `Hi Prutha's Cafe! I'd like to order:\n${entries
                    .map((e) => `• ${e.quantity}x ${e.item.title} (₹${(e.item.price * e.quantity).toFixed(0)})`)
                    .join('\n')}\nTotal (incl. 5% GST): ₹${total.toFixed(2)}\nName: ${customerName || 'Guest'}\nNotes: ${notes || 'None'}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="sm:w-auto bg-basil text-white px-6 py-3.5 rounded-full font-semibold shadow-pill hover:bg-basil/90 transition-all flex items-center justify-center text-sm"
              >
                Send via WhatsApp
              </a>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}


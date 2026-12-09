import React, { useEffect, useState } from "react";
import { LocalDB, Order } from "../lib/db";
import { navigateTo } from "../lib/router";

export default function OrderTrackingPage({ orderNumber }: { orderNumber: string }) {
  const [order, setOrder] = useState<Order | null>(() => LocalDB.getOrderById(orderNumber) || null);
  const [loading, setLoading] = useState<boolean>(!order);

  useEffect(() => {
    const refresh = async () => {
      const local = LocalDB.getOrderById(orderNumber);
      if (local) {
        setOrder(local);
        setLoading(false);
      }
      try {
        if (window.location.protocol.startsWith("http")) {
          const res = await fetch(`/api/pos/orders/${encodeURIComponent(orderNumber)}`);
          if (res.ok) {
            const remote = await res.json();
            if (remote && remote.id) {
              LocalDB.upsertExternalOrder(remote);
              setOrder(remote);
              setLoading(false);
              return;
            }
          }
        }
        await LocalDB.fetchOrders();
        const synced = LocalDB.getOrderById(orderNumber);
        if (synced) setOrder(synced);
      } catch {
        // offline fallback
      } finally {
        setLoading(false);
      }
    };

    refresh();
    const interval = setInterval(refresh, 5000);
    window.addEventListener("storage", refresh);
    return () => {
      clearInterval(interval);
      window.removeEventListener("storage", refresh);
    };
  }, [orderNumber]);

  const steps = [
    { key: "PENDING", label: "Order Received", desc: "Kitchen & Barista queue confirmed" },
    { key: "PREPARING", label: "Preparing Your Order", desc: "Freshly cooked & brewed in our kitchen" },
    { key: "READY", label: "Ready for Pickup", desc: "Waiting on the pickup counter" },
    { key: "COMPLETED", label: "Order Completed", desc: "Picked up & enjoyed" },
  ];

  const getStepIndex = (status: string) => {
    const s = (status || "").toLowerCase();
    if (s === "completed" || s === "served" || s === "delivered") return 3;
    if (s === "ready" || s === "packed") return 2;
    if (s === "preparing" || s === "in kitchen" || s === "accepted" || s === "confirmed") return 1;
    return 0;
  };

  const isCancelled = order
    ? ["cancelled", "rejected", "voided"].includes((order.orderStatus || "").toLowerCase())
    : false;
  const currentIdx = order ? getStepIndex(order.orderStatus) : 0;

  return (
    <div className="website-root min-h-screen bg-cream text-espresso py-12 px-5 sm:px-8 font-sans">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between pb-8 border-b border-espresso/10">
          <button
            type="button"
            onClick={() => navigateTo("/")}
            className="font-script text-3xl font-bold hover:opacity-80 transition-opacity"
          >
            Prutha&apos;s Cafe
          </button>
          <button
            type="button"
            onClick={() => navigateTo("/")}
            className="text-xs bg-espresso text-cream px-4 py-2 rounded-full hover:bg-espressoHover transition-all"
          >
            ← Back to Store
          </button>
        </div>

        {loading ? (
          <div className="py-20 text-center">
            <div className="font-script text-4xl animate-pulse">Pulling up your order...</div>
          </div>
        ) : !order ? (
          <div className="py-20 text-center bg-white/60 p-8 rounded-3xl border border-espresso/10 mt-8">
            <h2 className="font-script text-4xl font-bold">Order Not Found</h2>
            <p className="mt-2 text-espresso/70 text-sm">
              We couldn&apos;t find order #{orderNumber}.
            </p>
            <button
              type="button"
              onClick={() => navigateTo("/")}
              className="mt-6 inline-block bg-espresso text-cream px-6 py-2.5 rounded-full text-sm font-medium"
            >
              Return Home
            </button>
          </div>
        ) : (
          <div className="mt-8 space-y-6">
            <div className="bg-white/80 backdrop-blur-md p-6 sm:p-8 rounded-[28px] border border-espresso/10 shadow-sm text-center">
              <span className="font-script text-2xl text-espresso/70">Order Tracker</span>
              <h1 className="font-script text-5xl sm:text-6xl font-bold text-espresso mt-1">
                #{order.id}
              </h1>
              <p className="text-sm text-espresso/80 mt-1">
                Customer: <span className="font-semibold">{order.customerName}</span> • Payment:{" "}
                <span className="font-semibold">{order.paymentMethod || "Pay at Pickup"}</span>
              </p>

              <div className={`mt-6 p-4 rounded-2xl flex items-center justify-center gap-3 ${isCancelled ? "bg-red-600 text-white" : "bg-espresso text-cream"}`}>
                <span className={`w-3 h-3 rounded-full ${isCancelled ? "bg-white" : "bg-emerald-400 animate-ping"}`} />
                <span className="font-script text-2xl tracking-wide">
                  {isCancelled
                    ? "❌ ORDER CANCELLED / REJECTED"
                    : currentIdx === 2
                    ? "🔔 READY FOR PICKUP!"
                    : currentIdx === 1
                    ? "☕ PREPARING YOUR ORDER"
                    : currentIdx === 3
                    ? "✓ ORDER COMPLETED"
                    : "⏳ ORDER RECEIVED"}
                </span>
              </div>
            </div>

            <div className="bg-white/60 p-6 sm:p-8 rounded-[28px] border border-espresso/10">
              <h2 className="font-script text-3xl font-bold mb-6">Kitchen Progress</h2>
              <div className="space-y-6">
                {steps.map((s, idx) => {
                  const isDone = idx < currentIdx;
                  const isCurrent = idx === currentIdx;
                  return (
                    <div key={s.key} className="flex items-start gap-4">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 transition-colors ${
                          isDone
                            ? "bg-espresso text-cream"
                            : isCurrent
                            ? "bg-espresso text-cream ring-4 ring-espresso/20"
                            : "bg-espresso/10 text-espresso/40"
                        }`}
                      >
                        {isDone ? "✓" : idx + 1}
                      </div>
                      <div className="pt-0.5">
                        <div
                          className={`font-bold text-base ${
                            isCurrent ? "text-espresso" : "text-espresso/70"
                          }`}
                        >
                          {s.label}
                        </div>
                        <div className="text-xs text-espresso/60">{s.desc}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white/60 p-6 sm:p-8 rounded-[28px] border border-espresso/10">
              <h2 className="font-script text-3xl font-bold mb-4">Your Items</h2>
              <div className="space-y-2.5">
                {order.items.map((it, i) => (
                  <div
                    key={i}
                    className="flex justify-between items-center py-2 border-b border-espresso/5 last:border-none text-sm"
                  >
                    <div>
                      <span className="font-bold">{it.quantity}x</span> {it.name}
                    </div>
                    <span className="font-mono text-espresso/80">
                      ₹{(it.price * it.quantity).toFixed(0)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t border-espresso/10 space-y-1 text-sm text-espresso/80">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹{order.subtotal.toFixed(0)}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST (5%)</span>
                  <span>₹{order.gst.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-espresso pt-1">
                  <span>Total</span>
                  <span className="font-script text-2xl">₹{order.grandTotal.toFixed(2)}</span>
                </div>
              </div>

              {order.specialInstructions && (
                <div className="mt-4 p-3 bg-cream/70 rounded-xl text-xs text-espresso/80">
                  <span className="font-semibold">Note to Kitchen:</span>{" "}
                  {order.specialInstructions}
                </div>
              )}
            </div>

            <div className="bg-white/60 p-6 rounded-[28px] border border-espresso/10 text-xs sm:text-sm text-espresso/80 flex items-center justify-between gap-4">
              <div>
                <div className="font-bold text-espresso">Storefront Pickup:</div>
                <div>
                  Shop No. 3, Raghokul Building, Central Bazar Road, Bajaj Nagar, Nagpur – 440010
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="font-bold text-espresso">Hours Today:</div>
                <div>9:00 AM – 11:00 PM</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

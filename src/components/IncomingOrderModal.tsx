import React, { useState } from "react";
import { BellRing, CheckCircle2, XCircle, Globe, QrCode, Phone, User, MessageSquare, X } from "lucide-react";
import { Order } from "../lib/db";

interface IncomingOrderModalProps {
  pendingOrders: Order[];
  onAccept: (order: Order) => void;
  onReject: (order: Order, reason: string) => void;
  onDismiss: (orderId: string) => void;
}

const REJECT_REASONS = [
  "Item Out of Stock",
  "Kitchen Busy / High Wait Time",
  "Customer Requested Cancel",
  "Duplicate Order",
];

export default function IncomingOrderModal({
  pendingOrders,
  onAccept,
  onReject,
  onDismiss,
}: IncomingOrderModalProps) {
  const [showRejectReasons, setShowRejectReasons] = useState(false);
  const [selectedReason, setSelectedReason] = useState(REJECT_REASONS[0]);

  if (!pendingOrders || pendingOrders.length === 0) return null;

  const order = pendingOrders[0];
  const isQR =
    (order.source || "").toUpperCase() === "QR" ||
    (order.orderType || "").toLowerCase() === "dine-in" ||
    Boolean(order.tableNumber);

  return (
    <div className="fixed inset-0 z-[100] bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white border-2 border-[#C67C4E] rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden">
        {/* Top Urgent Banner */}
        <div className="bg-gradient-to-r from-[#C67C4E] to-amber-600 text-white px-5 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center animate-bounce">
              <BellRing className="w-4 h-4 text-white" />
            </span>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider opacity-90">
                New Incoming Order {pendingOrders.length > 1 ? `(1 of ${pendingOrders.length})` : ""}
              </div>
              <div className="text-base font-extrabold leading-tight">
                #{order.id} • ₹{Number(order.grandTotal || 0).toFixed(2)}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onDismiss(order.id)}
            title="Dismiss pop-up (order stays in Orders queue)"
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Source & Customer Info */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-100">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full ${
                isQR
                  ? "bg-amber-100 text-amber-900 border border-amber-200"
                  : "bg-blue-100 text-blue-900 border border-blue-200"
              }`}
            >
              {isQR ? <QrCode className="w-3.5 h-3.5" /> : <Globe className="w-3.5 h-3.5" />}
              {isQR
                ? `QR Dine-in${order.tableNumber ? ` • Table #${order.tableNumber}` : ""}`
                : "Website Takeaway"}
            </span>

            <span className="text-xs font-semibold text-stone-500">
              {order.paymentMethod || "Pay at Counter"}
            </span>
          </div>

          {order.transactionReference && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                  UPI Payment Submitted — Verify on Soundbox/App
                </div>
                <div className="text-sm font-mono font-extrabold text-emerald-950">
                  UTR: {order.transactionReference}
                </div>
              </div>
              <span className="text-[11px] font-bold bg-emerald-600 text-white px-2.5 py-1 rounded-full">
                ₹{Number(order.grandTotal || 0).toFixed(2)}
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-stone-700 bg-stone-50 p-3 rounded-xl border border-stone-100">
            <div className="flex items-center gap-1.5 font-semibold">
              <User className="w-3.5 h-3.5 text-stone-400" />
              <span>{order.customerName || "Guest"}</span>
            </div>
            {order.phoneNumber && (
              <div className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-stone-400" />
                <span>{order.phoneNumber}</span>
              </div>
            )}
            {order.specialInstructions && (
              <div className="sm:col-span-2 flex items-start gap-1.5 text-amber-800 bg-amber-50 p-2 rounded-lg border border-amber-100 mt-1">
                <MessageSquare className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                <span>
                  <strong>Note:</strong> {order.specialInstructions}
                </span>
              </div>
            )}
          </div>

          {/* Order Items */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
              Items ({order.items?.reduce((s, i) => s + (i.quantity || 1), 0) || 0})
            </div>
            <div className="divide-y divide-stone-100 border border-stone-200 rounded-xl overflow-hidden">
              {(order.items || []).map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between px-3 py-2 bg-white text-sm"
                >
                  <div>
                    <span className="font-bold text-[#C67C4E] mr-1.5">{item.quantity}x</span>
                    <span className="font-medium text-stone-900">{item.name}</span>
                    {item.customization && (
                      <span className="block text-[11px] text-stone-500 ml-5">
                        {item.customization}
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-xs font-semibold text-stone-700">
                    ₹{(item.price * item.quantity).toFixed(0)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Totals */}
          <div className="flex items-center justify-between text-sm font-bold text-stone-900 bg-stone-50 px-3.5 py-2.5 rounded-xl border border-stone-200">
            <span>Grand Total (incl. GST)</span>
            <span className="text-lg font-extrabold text-[#C67C4E]">
              ₹{Number(order.grandTotal || 0).toFixed(2)}
            </span>
          </div>

          {/* Reject Reason Picker */}
          {showRejectReasons && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl space-y-2">
              <p className="text-xs font-bold text-red-800">Select reason to reject order:</p>
              <div className="flex flex-wrap gap-1.5">
                {REJECT_REASONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setSelectedReason(r)}
                    className={`text-xs px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
                      selectedReason === r
                        ? "bg-red-600 text-white border-red-600 font-semibold"
                        : "bg-white text-red-800 border-red-200 hover:bg-red-100"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            {!showRejectReasons ? (
              <button
                type="button"
                onClick={() => setShowRejectReasons(true)}
                className="py-3 px-4 rounded-xl border-2 border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
                <span>Reject</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onReject(order, selectedReason);
                  setShowRejectReasons(false);
                }}
                className="py-3 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
              >
                <XCircle className="w-4 h-4" />
                <span>Confirm Reject</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setShowRejectReasons(false);
                onAccept(order);
              }}
              className="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{order.transactionReference ? "Verify UTR & Accept" : "Accept & Cook"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

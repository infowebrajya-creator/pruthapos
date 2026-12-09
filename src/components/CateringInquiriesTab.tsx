import React, { useEffect, useState } from "react";
import { Calendar, Mail, Phone, Users, MessageSquare, RefreshCw } from "lucide-react";
import { LocalDB } from "../lib/db";
import { CateringInquiry, CateringInquiryStatus } from "../types";

const STATUS_OPTIONS: CateringInquiryStatus[] = ["NEW", "CONTACTED", "BOOKED", "ARCHIVED"];

const STATUS_BADGE: Record<CateringInquiryStatus, string> = {
  NEW: "bg-amber-100 text-amber-800 border-amber-200",
  CONTACTED: "bg-blue-100 text-blue-800 border-blue-200",
  BOOKED: "bg-emerald-100 text-emerald-800 border-emerald-200",
  ARCHIVED: "bg-stone-100 text-stone-600 border-stone-200",
};

export default function CateringInquiriesTab() {
  const [inquiries, setInquiries] = useState<CateringInquiry[]>(() => LocalDB.getCateringInquiries());
  const [loading, setLoading] = useState(false);

  const loadInquiries = async () => {
    setLoading(true);
    try {
      const list = await LocalDB.fetchCateringInquiries();
      setInquiries(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInquiries();
    const handleUpdate = () => setInquiries(LocalDB.getCateringInquiries());
    window.addEventListener("catering_updated", handleUpdate);
    return () => window.removeEventListener("catering_updated", handleUpdate);
  }, []);

  const handleStatusChange = (id: string, status: CateringInquiryStatus) => {
    LocalDB.updateCateringInquiryStatus(id, status);
    setInquiries(LocalDB.getCateringInquiries());
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-stone-200 shadow-2xs">
        <div>
          <h2 className="text-base font-bold text-stone-900">Website Catering &amp; Bulk Inquiries</h2>
          <p className="text-xs text-stone-500">
            Leads submitted from the Café Website bulk/event inquiry form.
          </p>
        </div>
        <button
          type="button"
          onClick={loadInquiries}
          disabled={loading}
          className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {inquiries.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center text-stone-500 text-sm">
          No catering inquiries yet. Submissions from the website will appear here.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {inquiries.map((inq) => (
            <div
              key={inq.id}
              className="bg-white rounded-2xl border border-stone-200 p-4 shadow-2xs flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-mono text-stone-400">{inq.id}</span>
                    <h3 className="text-sm font-bold text-stone-900">{inq.name}</h3>
                    <span className="inline-block text-[11px] font-medium text-[#C67C4E]">
                      {inq.eventType}
                    </span>
                  </div>
                  <select
                    value={inq.status}
                    onChange={(e) =>
                      handleStatusChange(inq.id, e.target.value as CateringInquiryStatus)
                    }
                    className={`text-xs font-bold px-2.5 py-1 rounded-full border cursor-pointer ${
                      STATUS_BADGE[inq.status] || STATUS_BADGE.NEW
                    }`}
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap gap-3 text-xs text-stone-600 pt-1">
                  {inq.phone && (
                    <span className="inline-flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-stone-400" />
                      {inq.phone}
                    </span>
                  )}
                  {inq.email && (
                    <span className="inline-flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-stone-400" />
                      {inq.email}
                    </span>
                  )}
                  {inq.eventDate && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-stone-400" />
                      {inq.eventDate}
                    </span>
                  )}
                  {inq.guestCount !== undefined && (
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-stone-400" />
                      {inq.guestCount} guests
                    </span>
                  )}
                </div>

                {inq.preferredItems && (
                  <div className="text-xs bg-stone-50 border border-stone-100 rounded-lg p-2 text-stone-700">
                    <span className="font-semibold">Preferred:</span> {inq.preferredItems}
                  </div>
                )}

                {inq.message && (
                  <div className="text-xs text-stone-600 flex items-start gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-stone-400 mt-0.5 flex-shrink-0" />
                    <span>{inq.message}</span>
                  </div>
                )}
              </div>

              <div className="text-[11px] text-stone-400 border-t border-stone-100 pt-2">
                Received {new Date(inq.createdAt).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

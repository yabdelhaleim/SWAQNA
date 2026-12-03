"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Phone,
  MessageCircle,
  Store,
  MapPin,
  RefreshCw,
  CheckCircle2,
  Clock,
  XCircle,
  UserPlus,
} from "lucide-react";

interface MerchantLead {
  id: string;
  owner_name: string;
  store_name: string;
  phone: string;
  merchant_type: "HOME_KITCHEN" | "RESTAURANT" | "RETAIL_SHOP";
  city: string | null;
  notes: string | null;
  status: "NEW" | "CONTACTED" | "APPROVED" | "REJECTED";
  admin_notes: string | null;
  created_at: string;
}

interface AdminLeadsViewProps {
  token: string;
  apiUrl: string;
}

const TYPE_LABELS: Record<string, string> = {
  RESTAURANT: "مطعم / كافيه",
  HOME_KITCHEN: "أكل بيتي",
  RETAIL_SHOP: "محل تجاري",
};

const STATUS_BADGES: Record<
  string,
  { label: string; cls: string; icon: React.ElementType }
> = {
  NEW: {
    label: "جديد",
    cls: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    icon: Clock,
  },
  CONTACTED: {
    label: "تم التواصل",
    cls: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    icon: Phone,
  },
  APPROVED: {
    label: "مقبول",
    cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    icon: CheckCircle2,
  },
  REJECTED: {
    label: "مرفوض",
    cls: "bg-rose-500/15 text-rose-400 border-rose-500/30",
    icon: XCircle,
  },
};

export const AdminLeadsView: React.FC<AdminLeadsViewProps> = ({
  token,
  apiUrl,
}) => {
  const [leads, setLeads] = useState<MerchantLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("ALL");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${apiUrl}/admin/leads`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });
      const json = await res.json();
      if (res.ok && Array.isArray(json.data)) {
        setLeads(json.data);
      }
    } catch {
      // ignore network error silently
    } finally {
      setLoading(false);
    }
  }, [apiUrl, token]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const updateStatus = async (
    id: string,
    status: "NEW" | "CONTACTED" | "APPROVED" | "REJECTED"
  ) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`${apiUrl}/admin/leads/${id}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ status }),
      });
      const json = await res.json();
      if (res.ok && json.data) {
        setLeads((prev) =>
          prev.map((l) => (l.id === id ? { ...l, status: json.data.status } : l))
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const formatWhatsApp = (rawPhone: string) => {
    const digits = rawPhone.replace(/\D/g, "");
    if (digits.startsWith("01") && digits.length === 11) {
      return `2${digits}`;
    }
    return digits;
  };

  const filtered =
    filter === "ALL" ? leads : leads.filter((l) => l.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-souqna-gold" />
            <span>طلبات انضمام التجار</span>
          </h2>
          <p className="text-xs text-souqna-text-muted mt-1">
            التجار المسجلون من صفحة الهبوط — تواصل معهم لتفعيل حساباتهم
          </p>
        </div>

        <button
          onClick={fetchLeads}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-souqna-card border border-souqna-border text-xs font-bold text-white hover:border-souqna-gold/50 self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          <span>تحديث</span>
        </button>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "ALL", label: `الكل (${leads.length})` },
          {
            id: "NEW",
            label: `جديد (${leads.filter((l) => l.status === "NEW").length})`,
          },
          {
            id: "CONTACTED",
            label: `تم التواصل (${
              leads.filter((l) => l.status === "CONTACTED").length
            })`,
          },
          {
            id: "APPROVED",
            label: `مقبول (${
              leads.filter((l) => l.status === "APPROVED").length
            })`,
          },
          {
            id: "REJECTED",
            label: `مرفوض (${
              leads.filter((l) => l.status === "REJECTED").length
            })`,
          },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
              filter === tab.id
                ? "bg-souqna-gold/15 border-souqna-gold text-souqna-gold"
                : "bg-souqna-card border-souqna-border text-souqna-text-secondary hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Leads List */}
      {loading ? (
        <div className="py-12 text-center text-souqna-text-muted text-sm">
          جاري تحميل الطلبات...
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-12 text-center bg-souqna-card border border-souqna-border rounded-2xl text-souqna-text-muted text-sm">
          لا توجد طلبات انضمام في هذا القسم حالياً.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((lead) => {
            const badge = STATUS_BADGES[lead.status] || STATUS_BADGES.NEW;
            const BadgeIcon = badge.icon;
            return (
              <div
                key={lead.id}
                className="p-5 rounded-2xl bg-souqna-card border border-souqna-border space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-extrabold text-base text-white flex items-center gap-1.5">
                        <Store className="w-4 h-4 text-souqna-gold" />
                        <span>{lead.store_name}</span>
                      </h3>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/5 text-gray-300 border border-white/10">
                        {TYPE_LABELS[lead.merchant_type] || lead.merchant_type}
                      </span>
                    </div>
                    <p className="text-xs text-souqna-text-secondary mt-1">
                      المسؤول: <strong className="text-white">{lead.owner_name}</strong>
                    </p>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full border shrink-0 ${badge.cls}`}
                  >
                    <BadgeIcon className="w-3.5 h-3.5" />
                    <span>{badge.label}</span>
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-souqna-text-secondary">
                  <span dir="ltr" className="font-mono text-white font-bold">
                    {lead.phone}
                  </span>
                  {lead.city && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-souqna-gold" />
                      <span>{lead.city}</span>
                    </span>
                  )}
                  <span className="text-[11px] text-souqna-text-muted">
                    {new Date(lead.created_at).toLocaleDateString("ar-EG", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>

                {lead.notes && (
                  <p className="text-xs text-gray-300 bg-souqna-base/60 p-3 rounded-xl border border-souqna-border/60">
                    {lead.notes}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-souqna-border/60">
                  <div className="flex items-center gap-2">
                    <a
                      href={`tel:${lead.phone}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-500/15 text-blue-400 border border-blue-500/30 text-xs font-bold hover:bg-blue-500/25"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>اتصال</span>
                    </a>
                    <a
                      href={`https://wa.me/${formatWhatsApp(lead.phone)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-xs font-bold hover:bg-emerald-500/25"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>واتساب</span>
                    </a>
                  </div>

                  <select
                    disabled={updatingId === lead.id}
                    value={lead.status}
                    onChange={(e) =>
                      updateStatus(
                        lead.id,
                        e.target.value as
                          | "NEW"
                          | "CONTACTED"
                          | "APPROVED"
                          | "REJECTED"
                      )
                    }
                    className="px-3 py-1.5 rounded-xl bg-souqna-base border border-souqna-border text-xs font-bold text-white focus:outline-none focus:border-souqna-gold"
                  >
                    <option value="NEW">جديد</option>
                    <option value="CONTACTED">تم التواصل</option>
                    <option value="APPROVED">مقبول</option>
                    <option value="REJECTED">مرفوض</option>
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Wallet, CheckCircle2, XCircle, RefreshCw, Clock } from "lucide-react";

interface TopupRequest {
  id: string;
  amount: string;
  method: "VODAFONE_CASH" | "INSTAPAY";
  sender_phone_or_ref: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  created_at: string;
  user?: {
    id: string;
    full_name: string | null;
    phone_number: string;
  };
}

interface AdminWalletTopupsViewProps {
  token: string;
  apiUrl: string;
}

export const AdminWalletTopupsView: React.FC<AdminWalletTopupsViewProps> = ({
  token,
  apiUrl,
}) => {
  const [items, setItems] = useState<TopupRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${apiUrl}/admin/wallet-topups`, {
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      });
      const json = await res.json();
      if (res.ok && Array.isArray(json.data)) {
        setItems(json.data);
      }
    } finally {
      setLoading(false);
    }
  }, [apiUrl, token]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAction = async (id: string, action: "approve" | "reject") => {
    setBusyId(id);
    try {
      const res = await fetch(`${apiUrl}/admin/wallet-topups/${id}/${action}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      });
      if (res.ok) {
        await load();
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <Wallet className="w-5 h-5 text-souqna-gold" />
            <span>طلبات شحن محافظ العملاء</span>
          </h2>
          <p className="text-xs text-souqna-text-muted mt-1">
            راجع تحويلات فودافون كاش وإنستاباي ووافق لإضافة الرصيد لمحفظة العميل فوراً
          </p>
        </div>
        <button
          onClick={load}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-souqna-card border border-souqna-border text-xs font-bold text-white"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          <span>تحديث</span>
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-souqna-text-muted text-sm">
          جاري التحميل...
        </div>
      ) : items.length === 0 ? (
        <div className="py-12 text-center bg-souqna-card border border-souqna-border rounded-2xl text-souqna-text-muted text-sm">
          لا توجد طلبات شحن حالياً.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="p-5 rounded-2xl bg-souqna-card border border-souqna-border space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-lg font-black text-souqna-gold">
                    {Number(item.amount).toFixed(2)} ج.م
                  </p>
                  <p className="text-xs text-white font-bold mt-0.5">
                    {item.user?.full_name || "عميل"} —{" "}
                    <span dir="ltr" className="font-mono">
                      {item.user?.phone_number}
                    </span>
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                    item.status === "APPROVED"
                      ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                      : item.status === "REJECTED"
                      ? "bg-rose-500/15 text-rose-400 border-rose-500/30"
                      : "bg-amber-500/15 text-amber-400 border-amber-500/30"
                  }`}
                >
                  {item.status === "APPROVED" ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : item.status === "REJECTED" ? (
                    <XCircle className="w-3.5 h-3.5" />
                  ) : (
                    <Clock className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {item.status === "APPROVED"
                      ? "تمت الموافقة"
                      : item.status === "REJECTED"
                      ? "مرفوض"
                      : "قيد المراجعة"}
                  </span>
                </span>
              </div>

              <div className="text-xs text-souqna-text-secondary flex flex-wrap gap-4">
                <span>
                  الطريقة:{" "}
                  <strong className="text-white">
                    {item.method === "VODAFONE_CASH" ? "فودافون كاش" : "إنستاباي"}
                  </strong>
                </span>
                <span>
                  رقم التحويل/المرجع:{" "}
                  <strong dir="ltr" className="text-white font-mono">
                    {item.sender_phone_or_ref}
                  </strong>
                </span>
              </div>

              {item.status === "PENDING" && (
                <div className="flex items-center gap-2 pt-2 border-t border-souqna-border/60">
                  <button
                    disabled={busyId === item.id}
                    onClick={() => handleAction(item.id, "approve")}
                    className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold disabled:opacity-50"
                  >
                    موافقة وإضافة الرصيد
                  </button>
                  <button
                    disabled={busyId === item.id}
                    onClick={() => handleAction(item.id, "reject")}
                    className="px-4 py-2 rounded-xl bg-rose-600/20 border border-rose-500/40 text-rose-300 text-xs font-bold disabled:opacity-50"
                  >
                    رفض
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

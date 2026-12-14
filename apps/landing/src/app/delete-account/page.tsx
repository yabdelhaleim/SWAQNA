"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Trash2, CheckCircle2, Phone, FileText, Loader2, ArrowRight } from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://api.swaqna.remotelly1.site/api/v1";

const EGYPT_PHONE_REGEX = /^(010|011|012|015)[0-9]{8}$/;

export default function DeleteAccountPage() {
  const [phone, setPhone] = useState("");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const normalized = phone.replace(/\s+/g, "").replace(/^\+?20/, "0");
    if (!EGYPT_PHONE_REGEX.test(normalized)) {
      setErrorMsg("من فضلك أدخل رقم موبايل مصري صحيح مكون من 11 رقم.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/account-deletion-request`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          phone_number: normalized,
          reason: reason.trim() || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.message || "حدث خطأ أثناء إرسال الطلب");
      }
      setSubmitted(true);
      setPhone("");
      setReason("");
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "تعذر الاتصال بالخادم");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1A19] text-[#F4F6F8] py-10 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#26A69A] hover:underline"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة للرئيسية</span>
          </Link>
          <img src="/images/swaqna-logo.svg" alt="سوقنا" className="h-6 w-auto" />
        </div>

        <div className="p-6 sm:p-8 rounded-2xl bg-[#132B2A] border border-[#1F4441] space-y-6">
          <div className="flex items-center gap-3 border-b border-[#1F4441] pb-4">
            <div className="w-11 h-11 rounded-xl bg-[#D92D20]/15 border border-[#D92D20]/40 flex items-center justify-center text-[#D92D20]">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-kufi text-2xl font-bold text-white">
                طلب حذف الحساب والبيانات
              </h1>
              <p className="text-xs text-[#A5B8B6]">
                تطبيق سوقنا (Souqna — com.swaqna.app)
              </p>
            </div>
          </div>

          <div className="space-y-3 text-sm text-[#D7E4E2] leading-relaxed bg-[#0B1A19] p-4 rounded-xl border border-[#1F4441]">
            <p className="font-bold text-[#FFB800]">ماذا يحدث عند حذف حسابك؟</p>
            <ul className="list-disc pr-5 space-y-1.5 text-xs sm:text-sm">
              <li>
                <strong>البيانات التي يتم حذفها:</strong> الاسم، رقم الهاتف، البريد الإلكتروني، الصورة الشخصية، العناوين المحفوظة، المفضلة، وجميع جلسات الدخول النشطة.
              </li>
              <li>
                <strong>البيانات التي يتم الاحتفاظ بها:</strong> سجلات الطلبات والفواتير السابقة بشكل مجهول الهوية (بدون ربطها بهويتك الشخصية) لأغراض قانونية وضريبية ومحاسبية لمدة تصل إلى 5 سنوات.
              </li>
              <li>
                يمكنك أيضاً حذف حسابك مباشرة وفورياً من داخل التطبيق عبر: <strong>الحساب ← حذف الحساب</strong>.
              </li>
            </ul>
          </div>

          {submitted ? (
            <div className="py-8 text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-[#26A69A] mx-auto" />
              <h2 className="text-lg font-bold text-white">
                تم استلام طلب حذف الحساب بنجاح
              </h2>
              <p className="text-sm text-[#A5B8B6]">
                سيتم مراجعة الطلب وحذف بياناتك الشخصية خلال 24 ساعة.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <div className="p-3 rounded-xl bg-[#D92D20]/15 border border-[#D92D20]/50 text-red-200 text-xs font-bold">
                  {errorMsg}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#CFE0DE] mb-1.5">
                  رقم الموبايل المسجل في التطبيق *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#6F8885] absolute right-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    dir="ltr"
                    maxLength={11}
                    inputMode="numeric"
                    value={phone}
                    onChange={(e) =>
                      setPhone(e.target.value.replace(/[^0-9]/g, "").slice(0, 11))
                    }
                    placeholder="01012345678"
                    className="w-full pr-9 pl-3 py-2.5 rounded-xl bg-[#0B1A19] border border-[#1F4441] text-white text-sm text-right focus:outline-none focus:border-[#26A69A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#CFE0DE] mb-1.5">
                  سبب الحذف (اختياري)
                </label>
                <div className="relative">
                  <FileText className="w-4 h-4 text-[#6F8885] absolute right-3 top-3" />
                  <textarea
                    rows={3}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="اكتب سبب رغبتك في حذف الحساب..."
                    className="w-full pr-9 pl-3 py-2.5 rounded-xl bg-[#0B1A19] border border-[#1F4441] text-white text-sm focus:outline-none focus:border-[#26A69A] resize-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-[#D92D20] hover:bg-[#B91C1C] text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>جاري إرسال الطلب...</span>
                  </>
                ) : (
                  <span>إرسال طلب حذف الحساب</span>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

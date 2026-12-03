"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Store,
  UtensilsCrossed,
  Home,
  Phone,
  MapPin,
  User,
  FileText,
  Loader2,
  ArrowLeft,
  Check,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://api.swaqna.remotelly1.site/api/v1";

const EGYPT_GOVERNORATES = [
  "القاهرة",
  "الجيزة",
  "الإسكندرية",
  "القليوبية",
  "الدقهلية",
  "الشرقية",
  "الغربية",
  "المنوفية",
  "البحيرة",
  "كفر الشيخ",
  "دمياط",
  "بورسعيد",
  "الإسماعيلية",
  "السويس",
  "الفيوم",
  "بني سويف",
  "المنيا",
  "أسيوط",
  "سوهاج",
  "قنا",
  "الأقصر",
  "أسوان",
  "البحر الأحمر",
  "مطروح",
  "شمال سيناء",
  "جنوب سيناء",
  "الوادي الجديد",
];

const EGYPT_PHONE_REGEX = /^(010|011|012|015)[0-9]{8}$/;

type MerchantType = "RESTAURANT" | "HOME_KITCHEN" | "RETAIL_SHOP";

export default function LandingPage() {
  const [ownerName, setOwnerName] = useState("");
  const [storeName, setStoreName] = useState("");
  const [phone, setPhone] = useState("");
  const [merchantType, setMerchantType] = useState<MerchantType>("RESTAURANT");
  const [city, setCity] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const normalizedPhone = phone.replace(/\s+/g, "").replace(/^\+?20/, "0");

    if (!ownerName.trim() || !storeName.trim() || !normalizedPhone) {
      setErrorMsg("من فضلك املأ الاسم واسم المتجر ورقم الموبايل.");
      return;
    }

    if (!EGYPT_PHONE_REGEX.test(normalizedPhone)) {
      setErrorMsg(
        "رقم الموبايل غير صحيح. يجب أن يكون 11 رقم ويبدأ بـ 010 أو 011 أو 012 أو 015."
      );
      return;
    }

    if (!city) {
      setErrorMsg("من فضلك اختر المحافظة.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/leads/merchant`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          owner_name: ownerName.trim(),
          store_name: storeName.trim(),
          phone: normalizedPhone,
          merchant_type: merchantType,
          city,
          notes: notes.trim() || undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const firstErr =
          data?.errors && typeof data.errors === "object"
            ? Object.values(data.errors).flat()[0]
            : null;
        throw new Error(
          (firstErr as string) || data?.message || "حدث خطأ أثناء إرسال الطلب"
        );
      }

      setSubmitted(true);
      setOwnerName("");
      setStoreName("");
      setPhone("");
      setCity("");
      setNotes("");
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "تعذر الاتصال بالخادم، حاول مرة أخرى."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0E1113] text-[#F4F6F8]">
      {/* Top Bar */}
      <header className="border-b border-[#22282D] bg-[#0E1113]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/images/swaqna-icon.png"
              alt="سوقنا"
              className="w-9 h-9 rounded-lg object-cover"
            />
            <img
              src="/images/swaqna-logo.svg"
              alt="سوقنا"
              className="h-6 w-auto"
            />
          </div>
          <span className="text-xs font-bold text-[#9AA4AE]">
            تسجيل الشركاء والتجار — مصر
          </span>
        </div>
      </header>

      {/* Main Split Section: Pitch on Right, Form on Left */}
      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Right Column: Direct Egyptian Pitch */}
            <div className="lg:col-span-6 space-y-8 pt-2">
              <div className="space-y-4">
                <p className="text-sm font-extrabold text-[#26A69A] tracking-wide">
                  منصة سوقنا للتجار
                </p>
                <h1 className="text-3xl sm:text-5xl font-black leading-[1.2] text-white">
                  خلّي زباين منطقتك يشوفوا شغلك فيديو.. ويطلبوا في ثواني.
                </h1>
                <p className="text-[#A8B2BC] text-base sm:text-lg leading-relaxed">
                  بدل الصور الثابتة والمصاريف العالية على الإعلانات، في سوقنا
                  بتعرض أطباقك ومنتجاتك في فيديوهات قصيرة (Reels) قدام الناس
                  القريبة منك، والطلب بيوصلك مباشرة على لوحة التحكم.
                </p>
              </div>

              {/* Clean Checklist */}
              <div className="space-y-3.5 pt-2 border-t border-[#22282D]">
                {[
                  "التسجيل مجاني بالكامل وبدون أي رسوم اشتراك شهرية",
                  "لوحة تحكم سهلة لمتابعة الطلبات، المنيو، والمحفظة لحظة بلحظة",
                  "توصيل مرن: اختار التوصيل الخاص بيك أو شبكة مناديب سوقنا",
                  "فريقنا بيتواصل معاك ويساعدك في تجهيز حسابك وأول فيديو",
                ].map((line, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full bg-[#26A69A]/15 text-[#26A69A] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                    <span className="text-sm sm:text-base text-[#D7DEE4]">
                      {line}
                    </span>
                  </div>
                ))}
              </div>

              {/* Simple 3-Step Strip */}
              <div className="pt-4">
                <p className="text-xs font-bold text-[#7F8A94] mb-3">
                  إزاي بتبدأ معانا؟
                </p>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { n: "1", t: "سجّل بياناتك" },
                    { n: "2", t: "نكلمك نفعّلك" },
                    { n: "3", t: "ابدأ استقبل طلبات" },
                  ].map((s) => (
                    <div
                      key={s.n}
                      className="p-3.5 rounded-xl bg-[#15191D] border border-[#22282D]"
                    >
                      <div className="text-xs font-black text-[#E8521A] mb-1">
                        0{s.n}
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-white">
                        {s.t}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Left Column: Registration Card */}
            <div className="lg:col-span-6">
              <div className="p-6 sm:p-8 rounded-2xl bg-[#15191D] border border-[#262D34] shadow-xl">
                <div className="mb-6 pb-4 border-b border-[#22282D]">
                  <h2 className="text-xl sm:text-2xl font-black text-white">
                    سجّل متجرك الآن
                  </h2>
                  <p className="text-xs sm:text-sm text-[#8F99A3] mt-1">
                    اكتب بياناتك وهيتواصل معاك مسؤول التفعيل خلال 24 ساعة
                  </p>
                </div>

                {submitted ? (
                  <div className="py-10 text-center space-y-4">
                    <div className="w-14 h-14 rounded-full bg-[#26A69A]/15 border border-[#26A69A]/40 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-8 h-8 text-[#26A69A]" />
                    </div>
                    <h3 className="text-xl font-black text-white">
                      وصلنا طلبك بنجاح!
                    </h3>
                    <p className="text-[#A8B2BC] text-sm max-w-sm mx-auto leading-relaxed">
                      شكراً لتسجيلك في سوقنا. هنتواصل معاك على رقم الموبايل اللي
                      سجلته لتفعيل متجرك.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="mt-2 px-5 py-2.5 rounded-xl bg-[#0E1113] border border-[#2A323A] text-sm font-bold text-[#26A69A] hover:border-[#26A69A] transition-colors"
                    >
                      إرسال طلب آخر
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {errorMsg && (
                      <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/40 text-rose-300 text-xs sm:text-sm font-bold">
                        {errorMsg}
                      </div>
                    )}

                    {/* Business Type */}
                    <div>
                      <label className="block text-xs font-bold text-[#B8C2CC] mb-2">
                        نوع النشاط
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          {
                            id: "RESTAURANT" as MerchantType,
                            label: "مطعم / كافيه",
                            icon: UtensilsCrossed,
                          },
                          {
                            id: "HOME_KITCHEN" as MerchantType,
                            label: "أكل بيتي",
                            icon: Home,
                          },
                          {
                            id: "RETAIL_SHOP" as MerchantType,
                            label: "محل تجاري",
                            icon: Store,
                          },
                        ].map((t) => {
                          const active = merchantType === t.id;
                          return (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => setMerchantType(t.id)}
                              className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs font-bold transition-colors ${
                                active
                                  ? "bg-[#26A69A]/15 border-[#26A69A] text-[#26A69A]"
                                  : "bg-[#0E1113] border-[#262D34] text-[#8F99A3] hover:text-white"
                              }`}
                            >
                              <t.icon className="w-4 h-4 shrink-0" />
                              <span>{t.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-bold text-[#B8C2CC] mb-1.5">
                          الاسم بالكامل *
                        </label>
                        <div className="relative">
                          <User className="w-4 h-4 text-[#6B7680] absolute right-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            required
                            value={ownerName}
                            onChange={(e) => setOwnerName(e.target.value)}
                            placeholder="أحمد محمد"
                            className="w-full pr-9 pl-3 py-2.5 rounded-xl bg-[#0E1113] border border-[#262D34] text-white placeholder-[#5B6570] text-sm focus:outline-none focus:border-[#26A69A]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#B8C2CC] mb-1.5">
                          اسم المتجر / المطعم *
                        </label>
                        <div className="relative">
                          <Store className="w-4 h-4 text-[#6B7680] absolute right-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            required
                            value={storeName}
                            onChange={(e) => setStoreName(e.target.value)}
                            placeholder="مطبخ أم أحمد"
                            className="w-full pr-9 pl-3 py-2.5 rounded-xl bg-[#0E1113] border border-[#262D34] text-white placeholder-[#5B6570] text-sm focus:outline-none focus:border-[#26A69A]"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-bold text-[#B8C2CC] mb-1.5">
                          رقم الموبايل (واتساب) *
                        </label>
                        <div className="relative">
                          <Phone className="w-4 h-4 text-[#6B7680] absolute right-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="tel"
                            required
                            dir="ltr"
                            maxLength={11}
                            inputMode="numeric"
                            value={phone}
                            onChange={(e) =>
                              setPhone(
                                e.target.value.replace(/[^0-9]/g, "").slice(0, 11)
                              )
                            }
                            placeholder="01012345678"
                            className="w-full pr-9 pl-3 py-2.5 rounded-xl bg-[#0E1113] border border-[#262D34] text-white placeholder-[#5B6570] text-sm text-right focus:outline-none focus:border-[#26A69A]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#B8C2CC] mb-1.5">
                          المحافظة *
                        </label>
                        <div className="relative">
                          <MapPin className="w-4 h-4 text-[#6B7680] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <select
                            required
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            className="w-full pr-9 pl-3 py-2.5 rounded-xl bg-[#0E1113] border border-[#262D34] text-white text-sm focus:outline-none focus:border-[#26A69A]"
                          >
                            <option value="">اختر المحافظة...</option>
                            {EGYPT_GOVERNORATES.map((gov) => (
                              <option key={gov} value={gov}>
                                {gov}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#B8C2CC] mb-1.5">
                        ملاحظات إضافية (اختياري)
                      </label>
                      <div className="relative">
                        <FileText className="w-4 h-4 text-[#6B7680] absolute right-3 top-3" />
                        <textarea
                          rows={2}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="نوع الأكل أو المنتجات اللي بتقدمها..."
                          className="w-full pr-9 pl-3 py-2.5 rounded-xl bg-[#0E1113] border border-[#262D34] text-white placeholder-[#5B6570] text-sm focus:outline-none focus:border-[#26A69A] resize-none"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3.5 rounded-xl bg-[#E8521A] hover:bg-[#d44612] text-white font-extrabold text-sm sm:text-base transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          <span>جاري الإرسال...</span>
                        </>
                      ) : (
                        <>
                          <span>إرسال طلب الانضمام</span>
                          <ArrowLeft className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#22282D] py-6 px-4 text-center text-xs text-[#6B7680]">
        <p>© {new Date().getFullYear()} سوقنا — بوابة الشركاء والتجار</p>
      </footer>
    </div>
  );
}

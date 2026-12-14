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
    <div className="min-h-screen flex flex-col bg-[#0B1A19] text-[#F4F6F8]">
      {/* Top Bar */}
      <header className="border-b border-[#1D3B39] bg-[#0B1A19]/95 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/images/swaqna-icon.png"
              alt="سوقنا"
              className="w-9 h-9 rounded-lg object-cover border border-[#26A69A]/30"
            />
            <img
              src="/images/swaqna-logo.svg"
              alt="سوقنا"
              className="h-6 w-auto"
            />
          </div>
          <a
            href="#register-form"
            className="px-4 py-2 rounded-xl bg-[#D92D20] hover:bg-[#B91C1C] text-white text-xs sm:text-sm font-bold transition-colors"
          >
            سجّل متجرك الآن
          </a>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero + Form Split */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Right: Headline + Animated Showcase Images */}
            <div className="lg:col-span-6 space-y-7">
              <div className="space-y-4">
                <span className="inline-block text-xs font-extrabold px-3 py-1 rounded-full bg-[#132B2A] border border-[#26A69A]/40 text-[#FFB800]">
                  لقطة في كل حاجة — بوابة الشركاء
                </span>
                <h1 className="font-kufi text-3xl sm:text-5xl font-bold leading-[1.3] text-[#FFB800]">
                  اعرض منيو مطعمك{" "}
                  <span className="text-[#E53935]">ومنتجاتك بالصور..</span> وخلي
                  زباين منطقتك{" "}
                  <span className="text-[#E53935]">تطلب في ثواني</span>
                </h1>
                <p className="text-[#B6C8C6] text-base leading-relaxed">
                  سجّل متجرك أو مطعمك في سوقنا مجاناً، واعرض المنيو والأطباق
                  بصور جذابة توصل للعملاء حواليك، مع لوحة تحكم كاملة للطلبات والأرباح.
                </p>
              </div>

              {/* Animated App Showcase */}
              <div className="relative grid grid-cols-12 gap-4 items-center pt-2">
                <div className="col-span-7 animate-float-slow">
                  <div className="rounded-2xl overflow-hidden border-2 border-[#26A69A]/35 shadow-2xl bg-[#132B2A]">
                    <img
                      src="/images/hero-showcase.jpg"
                      alt="تطبيق سوقنا"
                      className="w-full h-auto object-cover hover:scale-[1.03] transition-transform duration-500"
                    />
                  </div>
                </div>
                <div className="col-span-5 animate-float-delayed">
                  <div className="rounded-2xl overflow-hidden border-2 border-[#FFB800]/40 shadow-2xl bg-[#132B2A]">
                    <img
                      src="/images/app-reels.jpg"
                      alt="فيديوهات الريلز في سوقنا"
                      className="w-full h-auto object-cover hover:scale-[1.03] transition-transform duration-500"
                    />
                  </div>
                </div>
              </div>

              {/* Quick Benefits */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {[
                  "التسجيل مجاني بدون اشتراك شهري",
                  "لوحة تحكم لحظية للطلبات والمنيو",
                  "توصيل خاص بيك أو عبر مناديب سوقنا",
                  "متابعة الأرباح والمحفظة بوضوح",
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2.5 p-3 rounded-xl bg-[#132B2A]/80 border border-[#1D3B39]"
                  >
                    <span className="w-5 h-5 rounded-full bg-[#D92D20] text-white flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-[#E4ECEB]">
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Left: Registration Form */}
            <div id="register-form" className="lg:col-span-6">
              <div className="p-6 sm:p-8 rounded-2xl bg-[#132B2A] border border-[#1F4441] shadow-2xl">
                <div className="mb-6 pb-4 border-b border-[#1F4441]">
                  <h2 className="font-kufi text-2xl sm:text-3xl font-bold text-white">
                    سجّل متجرك الآن
                  </h2>
                  <p className="text-xs sm:text-sm text-[#A5B8B6] mt-1">
                    املأ بياناتك وهيتواصل معاك فريق سوقنا لتفعيل حسابك
                  </p>
                </div>

                {submitted ? (
                  <div className="py-10 text-center space-y-4">
                    <div className="w-16 h-16 rounded-full bg-[#26A69A]/20 border border-[#26A69A]/50 flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-9 h-9 text-[#26A69A]" />
                    </div>
                    <h3 className="font-kufi text-2xl font-bold text-white">
                      تم استلام طلبك بنجاح!
                    </h3>
                    <p className="text-[#B6C8C6] text-sm max-w-sm mx-auto leading-relaxed">
                      شكراً لتسجيلك في سوقنا. هنتواصل معاك على رقم الموبايل اللي
                      سجلته في أقرب وقت لتفعيل متجرك.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="mt-2 px-6 py-2.5 rounded-xl bg-[#0B1A19] border border-[#26A69A]/50 text-sm font-bold text-[#26A69A] hover:bg-[#26A69A]/10 transition-colors"
                    >
                      إرسال طلب آخر
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {errorMsg && (
                      <div className="p-3 rounded-xl bg-[#D92D20]/15 border border-[#D92D20]/50 text-red-200 text-xs sm:text-sm font-bold">
                        {errorMsg}
                      </div>
                    )}

                    {/* Business Type */}
                    <div>
                      <label className="block text-xs font-bold text-[#CFE0DE] mb-2">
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
                                  ? "bg-[#D92D20] border-[#D92D20] text-white"
                                  : "bg-[#0B1A19] border-[#1F4441] text-[#A5B8B6] hover:text-white"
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
                        <label className="block text-xs font-bold text-[#CFE0DE] mb-1.5">
                          الاسم بالكامل *
                        </label>
                        <div className="relative">
                          <User className="w-4 h-4 text-[#6F8885] absolute right-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            required
                            value={ownerName}
                            onChange={(e) => setOwnerName(e.target.value)}
                            placeholder="أحمد محمد"
                            className="w-full pr-9 pl-3 py-2.5 rounded-xl bg-[#0B1A19] border border-[#1F4441] text-white placeholder-[#5C7370] text-sm focus:outline-none focus:border-[#26A69A]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#CFE0DE] mb-1.5">
                          اسم المتجر / المطعم *
                        </label>
                        <div className="relative">
                          <Store className="w-4 h-4 text-[#6F8885] absolute right-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            required
                            value={storeName}
                            onChange={(e) => setStoreName(e.target.value)}
                            placeholder="مطبخ أم أحمد"
                            className="w-full pr-9 pl-3 py-2.5 rounded-xl bg-[#0B1A19] border border-[#1F4441] text-white placeholder-[#5C7370] text-sm focus:outline-none focus:border-[#26A69A]"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-xs font-bold text-[#CFE0DE] mb-1.5">
                          رقم الموبايل (واتساب) *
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
                              setPhone(
                                e.target.value.replace(/[^0-9]/g, "").slice(0, 11)
                              )
                            }
                            placeholder="01012345678"
                            className="w-full pr-9 pl-3 py-2.5 rounded-xl bg-[#0B1A19] border border-[#1F4441] text-white placeholder-[#5C7370] text-sm text-right focus:outline-none focus:border-[#26A69A]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#CFE0DE] mb-1.5">
                          المحافظة *
                        </label>
                        <div className="relative">
                          <MapPin className="w-4 h-4 text-[#6F8885] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <select
                            required
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            className="w-full pr-9 pl-3 py-2.5 rounded-xl bg-[#0B1A19] border border-[#1F4441] text-white text-sm focus:outline-none focus:border-[#26A69A]"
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
                      <label className="block text-xs font-bold text-[#CFE0DE] mb-1.5">
                        ملاحظات إضافية (اختياري)
                      </label>
                      <div className="relative">
                        <FileText className="w-4 h-4 text-[#6F8885] absolute right-3 top-3" />
                        <textarea
                          rows={2}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="نوع الأكل أو المنتجات اللي بتقدمها..."
                          className="w-full pr-9 pl-3 py-2.5 rounded-xl bg-[#0B1A19] border border-[#1F4441] text-white placeholder-[#5C7370] text-sm focus:outline-none focus:border-[#26A69A] resize-none"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3.5 rounded-xl bg-[#D92D20] hover:bg-[#B91C1C] text-white font-extrabold text-sm sm:text-base transition-colors disabled:opacity-60 flex items-center justify-center gap-2 shadow-lg shadow-[#D92D20]/25"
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
      <footer className="border-t border-[#1D3B39] py-6 px-4 text-center text-xs text-[#7E9693]">
        <p>© {new Date().getFullYear()} سوقنا — بوابة الشركاء والتجار</p>
      </footer>
    </div>
  );
}

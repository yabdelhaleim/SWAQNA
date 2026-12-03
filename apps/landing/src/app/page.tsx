"use client";

import React, { useState } from "react";
import {
  Film,
  Zap,
  Wallet,
  HeadphonesIcon,
  CheckCircle2,
  Store,
  UtensilsCrossed,
  Home,
  Phone,
  MapPin,
  User,
  FileText,
  ArrowDownLeft,
  Loader2,
  Sparkles,
  ShieldCheck,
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
    <div className="min-h-screen flex flex-col bg-swaqna-bg text-white overflow-x-hidden">
      {/* ===== Navbar ===== */}
      <header className="sticky top-0 z-40 border-b border-swaqna-border/70 bg-swaqna-bg/85 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/images/swaqna-icon.png"
              alt="سوقنا"
              className="w-10 h-10 rounded-xl object-cover border border-swaqna-teal/30"
            />
            <div className="flex items-center gap-2">
              <img
                src="/images/swaqna-logo.svg"
                alt="سوقنا"
                className="h-7 w-auto"
              />
              <span className="hidden sm:inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-swaqna-teal/15 text-swaqna-teal border border-swaqna-teal/30">
                بوابة الشركاء
              </span>
            </div>
          </div>

          <a
            href="#register"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-l from-swaqna-orange to-[#ff6b35] text-white font-bold text-sm shadow-lg shadow-swaqna-orange/25 hover:brightness-110 transition-all"
          >
            <span>سجّل متجرك الآن</span>
            <ArrowDownLeft className="w-4 h-4" />
          </a>
        </div>
      </header>

      {/* ===== Hero Section ===== */}
      <section className="relative pt-14 pb-20 sm:pt-20 sm:pb-24 px-4 sm:px-6">
        {/* Background Glow */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-24 right-1/4 w-96 h-96 bg-swaqna-teal/10 rounded-full blur-3xl" />
          <div className="absolute top-20 left-1/4 w-80 h-80 bg-swaqna-orange/10 rounded-full blur-3xl" />
        </div>

        <div className="relative max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-swaqna-card border border-swaqna-border text-xs sm:text-sm font-semibold text-swaqna-gold mb-6">
            <Sparkles className="w-4 h-4" />
            <span>منصة التجارة بالفيديو الأولى — لقطة في كل حاجة</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black leading-tight tracking-tight mb-6">
            اعرض منتجاتك بفيديوهات{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-l from-swaqna-teal to-emerald-400">
              Reels
            </span>{" "}
            وضاعف مبيعاتك مع{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-l from-swaqna-orange to-swaqna-gold">
              سـوقـنا
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-gray-300 text-base sm:text-lg leading-relaxed mb-10">
            سواء كنت صاحب مطعم، مشروع أكل بيتي، أو محل تجاري — تطبيق سوقنا بيوصّل
            منتجاتك لآلاف العملاء في منطقتك بطريقة جذابة وسريعة، مع لوحة تحكم
            متكاملة لإدارة الطلبات والأرباح.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="#register"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-l from-swaqna-orange to-[#ff6b35] text-white font-extrabold text-base shadow-xl shadow-swaqna-orange/30 hover:scale-[1.02] transition-transform"
            >
              <span>قدّم طلب انضمام مجاني</span>
              <ArrowDownLeft className="w-5 h-5" />
            </a>
            <a
              href="#features"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-swaqna-card border border-swaqna-border text-gray-200 font-bold text-base hover:border-swaqna-teal/50 transition-colors"
            >
              <span>اعرف المميزات</span>
            </a>
          </div>
        </div>
      </section>

      {/* ===== Features Section ===== */}
      <section id="features" className="py-16 px-4 sm:px-6 border-t border-swaqna-border/60 bg-swaqna-surface/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-black mb-3">
              ليه تنضم كشريك في <span className="text-swaqna-teal">سوقنا</span>؟
            </h2>
            <p className="text-gray-400 text-sm sm:text-base">
              كل الأدوات اللي تحتاجها عشان تبيع أكتر وتدير شغلك بسهولة
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: Film,
                color: "text-swaqna-orange bg-swaqna-orange/15 border-swaqna-orange/30",
                title: "تسويق بالفيديو (Reels)",
                desc: "اعرض أطباقك ومنتجاتك في فيديوهات قصيرة بتظهر للعملاء القريبين منك وتزود الطلبات فوراً.",
              },
              {
                icon: Zap,
                color: "text-swaqna-teal bg-swaqna-teal/15 border-swaqna-teal/30",
                title: "إدارة طلبات لحظية",
                desc: "استقبل الطلبات على لوحة تحكم التاجر مع تنبيهات صوتية فورية وتحديد وقت التحضير.",
              },
              {
                icon: Wallet,
                color: "text-swaqna-gold bg-swaqna-gold/15 border-swaqna-gold/30",
                title: "محفظة وأرباح واضحة",
                desc: "تابع مبيعاتك اليومية ورصيدك لحظة بلحظة مع طلبات سحب سهلة ومباشرة.",
              },
              {
                icon: HeadphonesIcon,
                color: "text-emerald-400 bg-emerald-500/15 border-emerald-500/30",
                title: "دعم وتوصيل مرن",
                desc: "اختار التوصيل الخاص بمتجرك أو اعتمد على شبكة مناديب سوقنا في منطقتك.",
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-swaqna-card border border-swaqna-border hover:border-swaqna-teal/40 transition-colors"
              >
                <div
                  className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-4 ${item.color}`}
                >
                  <item.icon className="w-6 h-6" />
                </div>
                <h3 className="font-extrabold text-lg mb-2">{item.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== How it works ===== */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-black mb-3">
              ابدأ البيع في <span className="text-swaqna-orange">3 خطوات</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: "01",
                title: "سجّل بياناتك",
                desc: "املأ الفورم بالأسفل ببيانات متجرك ورقم التواصل في أقل من دقيقة.",
              },
              {
                step: "02",
                title: "نتواصل معاك",
                desc: "فريقنا هيتواصل معاك لتفعيل الحساب ومساعدتك في تجهيز المنيو والريلز.",
              },
              {
                step: "03",
                title: "ابدأ استقبل طلبات",
                desc: "متجرك يظهر على التطبيق للعملاء وتبدأ تستقبل طلبات حقيقية فوراً.",
              },
            ].map((s) => (
              <div
                key={s.step}
                className="relative p-6 rounded-2xl bg-swaqna-card/70 border border-swaqna-border"
              >
                <span className="inline-block text-xs font-black px-3 py-1 rounded-full bg-swaqna-teal/15 text-swaqna-teal border border-swaqna-teal/30 mb-4">
                  خطوة {s.step}
                </span>
                <h3 className="font-extrabold text-lg mb-2">{s.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Registration Form Section ===== */}
      <section
        id="register"
        className="py-16 px-4 sm:px-6 border-t border-swaqna-border/60 bg-gradient-to-b from-swaqna-surface/70 to-swaqna-bg"
      >
        <div className="max-w-2xl mx-auto">
          <div className="p-6 sm:p-10 rounded-3xl bg-swaqna-card border border-swaqna-border shadow-2xl">
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-swaqna-orange/15 text-swaqna-orange text-xs font-bold mb-3">
                <ShieldCheck className="w-4 h-4" />
                <span>التسجيل مجاني 100%</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black mb-2">
                سجّل متجرك في سوقنا
              </h2>
              <p className="text-gray-400 text-sm">
                سيب بياناتك وهنتواصل معاك لتفعيل حساب التاجر الخاص بيك
              </p>
            </div>

            {submitted ? (
              <div className="py-10 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9 text-emerald-400" />
                </div>
                <h3 className="text-xl font-extrabold text-white">
                  تم استلام طلبك بنجاح! 🎉
                </h3>
                <p className="text-gray-300 text-sm max-w-md mx-auto leading-relaxed">
                  شكراً لانضمامك إلى سوقنا. فريقنا هيراجع بياناتك ويتواصل معاك على
                  رقم الموبايل اللي سجلته في أقرب وقت.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-4 px-6 py-2.5 rounded-xl bg-swaqna-surface border border-swaqna-border text-sm font-bold text-swaqna-teal hover:border-swaqna-teal transition-colors"
                >
                  تسجيل طلب آخر
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {errorMsg && (
                  <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-sm font-semibold">
                    {errorMsg}
                  </div>
                )}

                {/* Merchant Type */}
                <div>
                  <label className="block text-sm font-bold text-gray-200 mb-2">
                    نوع النشاط
                  </label>
                  <div className="grid grid-cols-3 gap-2.5">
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
                          className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border text-xs sm:text-sm font-bold transition-all ${
                            active
                              ? "bg-swaqna-teal/15 border-swaqna-teal text-swaqna-teal"
                              : "bg-swaqna-surface border-swaqna-border text-gray-400 hover:text-white"
                          }`}
                        >
                          <t.icon className="w-5 h-5" />
                          <span>{t.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Owner Name & Store Name */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-200 mb-1.5">
                      اسمك بالكامل *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-gray-500 absolute right-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        placeholder="مثال: أحمد محمد"
                        className="w-full pr-10 pl-4 py-3 rounded-xl bg-swaqna-surface border border-swaqna-border text-white placeholder-gray-500 text-sm focus:outline-none focus:border-swaqna-teal"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-200 mb-1.5">
                      اسم المتجر / المطعم *
                    </label>
                    <div className="relative">
                      <Store className="w-4 h-4 text-gray-500 absolute right-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={storeName}
                        onChange={(e) => setStoreName(e.target.value)}
                        placeholder="مثال: مطبخ أم أحمد"
                        className="w-full pr-10 pl-4 py-3 rounded-xl bg-swaqna-surface border border-swaqna-border text-white placeholder-gray-500 text-sm focus:outline-none focus:border-swaqna-teal"
                      />
                    </div>
                  </div>
                </div>

                {/* Phone & City */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-200 mb-1.5">
                      رقم الموبايل (واتساب) *
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-gray-500 absolute right-3.5 top-1/2 -translate-y-1/2" />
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
                        className="w-full pr-10 pl-4 py-3 rounded-xl bg-swaqna-surface border border-swaqna-border text-white placeholder-gray-500 text-sm text-right focus:outline-none focus:border-swaqna-teal"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-200 mb-1.5">
                      المحافظة *
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-gray-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <select
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full pr-10 pl-4 py-3 rounded-xl bg-swaqna-surface border border-swaqna-border text-white text-sm focus:outline-none focus:border-swaqna-teal"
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

                {/* Notes */}
                <div>
                  <label className="block text-sm font-bold text-gray-200 mb-1.5">
                    ملاحظات إضافية (اختياري)
                  </label>
                  <div className="relative">
                    <FileText className="w-4 h-4 text-gray-500 absolute right-3.5 top-3.5" />
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="اكتب نبذة بسيطة عن منتجاتك أو أي استفسار..."
                      className="w-full pr-10 pl-4 py-3 rounded-xl bg-swaqna-surface border border-swaqna-border text-white placeholder-gray-500 text-sm focus:outline-none focus:border-swaqna-teal resize-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-4 rounded-2xl bg-gradient-to-l from-swaqna-orange to-[#ff6b35] text-white font-extrabold text-base shadow-xl shadow-swaqna-orange/25 hover:brightness-110 disabled:opacity-60 transition-all flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>جاري إرسال الطلب...</span>
                    </>
                  ) : (
                    <span>إرسال طلب الانضمام</span>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ===== Footer ===== */}
      <footer className="mt-auto border-t border-swaqna-border/70 py-8 px-4 text-center text-xs text-gray-500">
        <div className="flex items-center justify-center gap-2 mb-2">
          <img src="/images/swaqna-logo.svg" alt="سوقنا" className="h-5 w-auto opacity-80" />
        </div>
        <p>© {new Date().getFullYear()} سوقنا — جميع الحقوق محفوظة</p>
      </footer>
    </div>
  );
}

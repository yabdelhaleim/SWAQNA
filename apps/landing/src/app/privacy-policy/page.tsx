import React from "react";
import Link from "next/link";
import { ShieldCheck, ArrowRight } from "lucide-react";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#0B1A19] text-[#F4F6F8] py-10 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-6">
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

        <div className="p-6 sm:p-10 rounded-2xl bg-[#132B2A] border border-[#1F4441] space-y-6 text-sm leading-relaxed text-[#D7E4E2]">
          <div className="flex items-center gap-3 border-b border-[#1F4441] pb-4">
            <ShieldCheck className="w-8 h-8 text-[#26A69A]" />
            <div>
              <h1 className="font-kufi text-2xl sm:text-3xl font-bold text-white">
                سياسة الخصوصية — سوقنا (Souqna)
              </h1>
              <p className="text-xs text-[#A5B8B6]">آخر تحديث: ديسمبر 2026</p>
            </div>
          </div>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#FFB800]">1. البيانات التي نجمعها</h2>
            <ul className="list-disc pr-5 space-y-1">
              <li>رقم الهاتف والاسم الكامل والبريد الإلكتروني الاختياري (لتسجيل الدخول عبر OTP وإدارة الحساب).</li>
              <li>عناوين التوصيل والمحافظة والمنطقة التي يدخلها العميل لتوصيل الطلبات.</li>
              <li>تفاصيل الطلبات والمشتريات والتعليقات والتقييمات وسجل معاملات وطلبات شحن المحفظة.</li>
              <li>رمز إشعارات الجهاز (Firebase Cloud Messaging Token) لإرسال تنبيهات حالة الطلبات والمحفظة.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#FFB800]">2. كيف نستخدم ونشارك البيانات</h2>
            <ul className="list-disc pr-5 space-y-1">
              <li>تُستخدم بيانات الطلب وعنوان التوصيل ورقم الهاتف فقط لتنفيذ وتوصيل الطلب عبر التاجر أو المندوب المختص.</li>
              <li>تُستخدم خدمة Firebase Cloud Messaging (Google) فقط لتوصيل إشعارات حالة الطلبات والمحفظة.</li>
              <li>قد يعرض التطبيق إعلانات عبر شبكة Google AdMob، والتي قد تستخدم معرّف الإعلانات الخاص بالجهاز (Advertising ID) لعرض إعلانات مناسبة وفقاً لسياسة خصوصية Google.</li>
              <li>لا نبيع بياناتك الشخصية لأي طرف ثالث.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#FFB800]">3. أمان البيانات والتشفير</h2>
            <p>
              يتم نقل جميع البيانات بين التطبيق وخوادم سوقنا عبر اتصال مشفر بالكامل (HTTPS / WSS)، مع تخزين رموز الجلسة محلياً على جهازك.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#FFB800]">4. الاحتفاظ بالبيانات وحذف الحساب</h2>
            <p>
              يمكنك حذف حسابك وبياناتك الشخصية في أي وقت من داخل التطبيق (حسابي ← حذف الحساب) أو عبر{" "}
              <Link href="/delete-account" className="text-[#26A69A] underline font-bold">
                صفحة طلب حذف الحساب
              </Link>{" "}
              بعد التحقق من ملكية رقم الهاتف عبر رمز OTP. يتم حذف بياناتك الشخصية وعناوينك وجلساتك فوراً، مع الاحتفاظ بسجلات الطلبات والفواتير بشكل مجهول الهوية لمدة 5 سنوات للأغراض الضريبية والمحاسبية والقانونية.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#FFB800]">5. التواصل مع مسؤول الخصوصية</h2>
            <p>
              لأي استفسار أو طلب يتعلق ببياناتك الشخصية وحمايتها، يمكنك التواصل مع مسؤول الخصوصية وحماية البيانات في سوقنا عبر البريد الإلكتروني:{" "}
              <a href="mailto:privacy@swaqna.remotelly1.site" className="text-[#26A69A] underline font-bold">
                privacy@swaqna.remotelly1.site
              </a>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

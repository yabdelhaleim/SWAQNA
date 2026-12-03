import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "سوقنا للشركاء | سجّل متجرك أو مطعمك وابدأ البيع",
  description:
    "انضم إلى منصة سوقنا — اعرض منتجاتك وأطباقك بفيديوهات قصيرة (Reels) واستقبل الطلبات مباشرة بدون تعقيد.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&family=Reem+Kufi:wght@600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased selection:bg-swaqna-orange/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}

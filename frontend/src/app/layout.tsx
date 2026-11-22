import type { Metadata } from "next";
import { Cairo, Geist_Mono } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/dashboard/Sidebar";

const cairo = Cairo({
  variable: "--font-sans",
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "EcoMart | منصة التجارة الإلكترونية متعددة التجار في الجزائر",
  description:
    "المنصة الأولى للتجارة الإلكترونية متعددة المتاجر في الجزائر - تدعم الـ 58 ولاية، الدفع عند الاستلام، عزل المتاجر، والتنبيهات الفورية.",
  keywords: [
    "تجارة إلكترونية",
    "الجزائر",
    "SaaS",
    "Multi-Vendor",
    "الدفع عند الاستلام",
    "COD",
    "متاجر إلكترونية",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ar"
      className={`${cairo.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

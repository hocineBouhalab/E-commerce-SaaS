"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, ShoppingCart, CreditCard, Headphones, Phone, X, ShieldCheck } from "lucide-react";

export const HomeFooter: React.FC = () => {
  const [supportOpen, setSupportOpen] = useState(false);

  return (
    <>
      {/* ================= FOOTER ================= */}
      <footer className="mt-20 border-t bg-white">
        <div className="mx-auto grid max-w-[1500px] gap-10 px-5 py-14 md:grid-cols-5">
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 text-2xl font-black text-emerald-700">
              EcoMart
              <span className="rounded-lg bg-emerald-700 p-1.5 text-white">
                <ShoppingCart size={17} />
              </span>
            </Link>

            <p className="mt-4 max-w-lg text-sm leading-8 text-slate-500">
              منصة تجارة إلكترونية متعددة التجار رائدة في الجزائر، تجمع نخبة المتاجر والمنتجات في تجربة شراء بسيطة وسريعة وآمنة تغطي كافة الـ 58 ولاية بأعلى معايير الجودة والموثوقية.
            </p>

            <div className="mt-6 flex items-center gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-800 transition"
              >
                انضم كبائع الآن
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
              >
                تعرف علينا
              </Link>
            </div>
          </div>

          <div>
            <b className="block text-lg font-black text-slate-800">المتجر</b>
            <div className="mt-4 space-y-3">
              <Link href="/home#categories" className="block text-sm text-slate-500 hover:text-emerald-700 transition">
                الأقسام والتصنيفات
              </Link>
              <Link href="/home#offers" className="block text-sm text-slate-500 hover:text-emerald-700 transition">
                العروض والتخفيضات
              </Link>
              <Link href="/home#new" className="block text-sm text-slate-500 hover:text-emerald-700 transition">
                أحدث المنتجات
              </Link>
              <Link href="/home#best" className="block text-sm text-slate-500 hover:text-emerald-700 transition">
                المتاجر الأكثر تقييماً
              </Link>
              <Link href="/home#brands" className="block text-sm text-slate-500 hover:text-emerald-700 transition">
                العلامات التجارية
              </Link>
            </div>
          </div>

          <div>
            <b className="block text-lg font-black text-slate-800">خدماتنا وضماناتنا</b>
            <div className="mt-4 space-y-3">
              <Link href="/about" className="block text-sm text-slate-500 hover:text-emerald-700 transition">
                شحن سريع لـ 58 ولاية
              </Link>
              <Link href="/about" className="block text-sm text-slate-500 hover:text-emerald-700 transition">
                الدفع عند الاستلام وبطاقة CIB
              </Link>
              <Link href="/privacy" className="block text-sm text-slate-500 hover:text-emerald-700 transition">
                سياسة الاسترجاع والضمان
              </Link>
              <button
                onClick={() => setSupportOpen(true)}
                className="block text-sm text-slate-500 hover:text-emerald-700 transition text-right"
              >
                خدمة العملاء المباشرة
              </button>
            </div>
          </div>

          <div>
            <b className="block text-lg font-black text-slate-800">عن EcoMart</b>
            <div className="mt-4 space-y-3">
              <Link href="/about" className="block text-sm text-slate-500 hover:text-emerald-700 transition">
                من نحن وقصتنا
              </Link>
              <Link href="/privacy" className="block text-sm text-slate-500 hover:text-emerald-700 transition">
                سياسة الخصوصية والشروط
              </Link>
              <Link href="/home#brands" className="block text-sm text-slate-500 hover:text-emerald-700 transition">
                الشركاء المعتمدون
              </Link>
              <Link href="/register" className="block text-sm text-slate-500 hover:text-emerald-700 transition">
                افتح متجرك معنا
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t">
          <div className="mx-auto flex max-w-[1500px] flex-col gap-4 px-5 py-5 text-xs text-slate-400 md:flex-row md:items-center md:justify-between">
            <span>© 2026 EcoMart SaaS. جميع الحقوق محفوظة لجمهورية الجزائر الديمقراطية الشعبية.</span>

            <span className="flex items-center gap-2">
              <Mail size={14} />
              contact@ecomart.dz
            </span>

            <span className="flex items-center gap-3">
              <CreditCard size={16} />
              البطاقة الذهبية · بطاقة CIB · الدفع عند الاستلام · Visa
            </span>
          </div>
        </div>
      </footer>

      {/* Floating Support Button */}
      <button
        onClick={() => setSupportOpen(true)}
        className="fixed bottom-6 left-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-2xl transition hover:scale-105 hover:bg-emerald-700"
        title="خدمة العملاء"
        aria-label="خدمة العملاء"
      >
        <Headphones size={24} />
      </button>

      {/* Support Modal Dialog */}
      {supportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b pb-4">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-emerald-100 p-2 text-emerald-700">
                  <Headphones size={22} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">خدمة العملاء والدعم الفني</h3>
                  <p className="text-xs text-slate-500">نحن هنا لمساعدتك على مدار الساعة</p>
                </div>
              </div>
              <button
                onClick={() => setSupportOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4 text-xs text-emerald-900 flex items-start gap-3">
                <ShieldCheck size={20} className="shrink-0 text-emerald-600 mt-0.5" />
                <div>
                  <p className="font-bold mb-1">ضمان تجربة تسوق آمنة 100%</p>
                  <p className="leading-relaxed">
                    فريق دعم EcoMart يتابع جميع الطلبات ويوفر حلولاً فورية للاستفسارات وعمليات الاسترجاع والشحن.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border p-4 text-sm flex items-center gap-3">
                <Phone size={18} className="text-emerald-600" />
                <div>
                  <div className="font-bold text-slate-800">+213 (0) 23 45 67 89</div>
                  <div className="text-xs text-slate-400">من السبت إلى الخميس: 09:00 - 18:00</div>
                </div>
              </div>

              <div className="rounded-2xl border p-4 text-sm flex items-center gap-3">
                <Mail size={18} className="text-emerald-600" />
                <div>
                  <div className="font-bold text-slate-800">support@ecomart.dz</div>
                  <div className="text-xs text-slate-400">رد فوري خلال أقل من ساعة</div>
                </div>
              </div>
            </div>

            <button
              onClick={() => setSupportOpen(false)}
              className="mt-6 w-full rounded-xl bg-emerald-700 py-3 text-sm font-bold text-white hover:bg-emerald-800 transition"
            >
              حسناً، فهمت
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default HomeFooter;


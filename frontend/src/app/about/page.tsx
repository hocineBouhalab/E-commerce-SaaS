"use client";

import React from "react";
import Link from "next/link";
import {
  ShoppingCart,
  Truck,
  ShieldCheck,
  RotateCcw,
  Store,
  Award,
  Users,
  Building,
  CheckCircle2,
  Phone,
  Mail,
  ArrowRight,
} from "lucide-react";
import HomeFooter from "@/components/home/HomeFooter";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dir-rtl">
      {/* Top Bar */}
      <header className="sticky top-0 z-50 border-b bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-4">
          <Link href="/home" className="flex items-center gap-2 text-2xl font-black text-emerald-700">
            <span>EcoMart</span>
            <span className="rounded-xl bg-emerald-700 p-2 text-white shadow-md">
              <ShoppingCart size={18} />
            </span>
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/home"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-emerald-700 transition"
            >
              <ArrowRight size={16} /> العودة للتسوق
            </Link>
            <Link
              href="/register"
              className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white shadow hover:bg-emerald-800 transition"
            >
              افتح متجرك كبائع
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-emerald-900 via-emerald-800 to-teal-900 py-24 text-white">
        <div className="mx-auto max-w-[1200px] px-6 text-center">
          <span className="inline-block rounded-full bg-emerald-700/60 border border-emerald-500/40 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-200 mb-6">
            منصة التجارة الإلكترونية متعددة المتاجر في الجزائر
          </span>
          <h1 className="text-4xl font-black sm:text-5xl lg:text-6xl leading-tight">
            نربط أفضل المتاجر المحلية بالمتسوقين في كل ولاية
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-emerald-100 sm:text-lg">
            EcoMart هي منصة SaaS جزائرية متكاملة تهدف إلى تمكين التجار وأصحاب المشاريع من إدارة متاجرهم الرقمية وتقديم تجربة تسوق آمنة وسلسة للمستهلك الجزائري عبر الـ 58 ولاية.
          </p>
        </div>
      </section>

      {/* Key Metrics */}
      <section className="mx-auto -mt-10 max-w-[1200px] px-6">
        <div className="grid grid-cols-2 gap-4 rounded-3xl bg-white p-8 shadow-xl sm:grid-cols-4 border border-slate-100">
          {[
            { label: "ولاية مغطاة", val: "58", icon: <Truck className="text-emerald-600" /> },
            { label: "متاجر معتمدة", val: "+10", icon: <Store className="text-emerald-600" /> },
            { label: "منتجات مصنفة", val: "+50", icon: <Award className="text-emerald-600" /> },
            { label: "نسبة رضا الزبائن", val: "99.4%", icon: <Users className="text-emerald-600" /> },
          ].map((stat, i) => (
            <div key={i} className="text-center p-3">
              <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50">
                {stat.icon}
              </div>
              <div className="text-3xl font-black text-slate-900">{stat.val}</div>
              <div className="text-xs font-bold text-slate-400 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Services & Guarantees */}
      <section className="mx-auto max-w-[1200px] px-6 py-20">
        <div className="text-center mb-14">
          <span className="text-xs font-bold text-emerald-700">لماذا تختار EcoMart؟</span>
          <h2 className="text-3xl font-black text-slate-900 mt-2">معايير الجودة والضمان في كل معاملة</h2>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          <div id="shipping" className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs hover:border-emerald-300 hover:shadow-lg transition">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <Truck size={28} />
            </div>
            <h3 className="text-xl font-bold text-slate-900">شحن سريع وموثوق (58 ولاية)</h3>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              شبكة شركاء توصيل تغطي جميع بلديات ودوائر الوطن من الشمال إلى أقصى الجنوب، مع إمكانية التوصيل حتى باب المنزل أو الاستلام من المكتب.
            </p>
          </div>

          <div id="payment" className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs hover:border-emerald-300 hover:shadow-lg transition">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-100 text-teal-700">
              <ShieldCheck size={28} />
            </div>
            <h3 className="text-xl font-bold text-slate-900">دفع آمن ومتعدد الخيارات</h3>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              اختر بين الدفع عند الاستلام (COD) بعد فحص المنتج، أو الدفع الرقمي الآمن عبر البطاقة الذهبية وبطاقة CIB البنكية وفق أعلى بروتوكولات التشفير.
            </p>
          </div>

          <div id="returns" className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xs hover:border-emerald-300 hover:shadow-lg transition">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
              <RotateCcw size={28} />
            </div>
            <h3 className="text-xl font-bold text-slate-900">ضمان الاسترجاع وحماية المشتري</h3>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              سياسة واضحة لحماية المشتري تتيح لك إرجاع أو استبدال أي منتج غير مطابق للمواصفات خلال مهلة الضمان المحددة مع استرداد أموالك بدون تعقيدات.
            </p>
          </div>
        </div>
      </section>

      {/* Ecosystem & Architecture */}
      <section className="bg-white border-y border-slate-100 py-20">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <span className="text-xs font-bold text-emerald-700">النموذج التقني</span>
              <h2 className="text-3xl font-black text-slate-900 mt-2">
                بيئة SaaS متكاملة متعددة الأدوار (Multi-Tenant Architecture)
              </h2>
              <p className="mt-4 text-sm leading-8 text-slate-600">
                صُممت منصة EcoMart لتمنح كلاً من التاجر والمدير والعميل تجربة مخصصة ومحمية بالكامل:
              </p>

              <div className="mt-6 space-y-4">
                {[
                  {
                    title: "لوحة تحكم البائع (Vendor Portal)",
                    desc: "إدارة المخزون، معالجة الطلبات، تتبع الأرباح، وتخصيص إعدادات المتجر وطرق الدفع والشحن.",
                  },
                  {
                    title: "لوحة السوبر آدمن (Super Admin)",
                    desc: "مراقبة كل المتاجر، المصادقة على طلبات الانضمام، رصد التدفقات المالية والإحصائيات الحية.",
                  },
                  {
                    title: "تجربة الزبون السلسة (Client Experience)",
                    desc: "تصفح حسب الفئات والمتاجر، سلة تسوق موحدة تدعم المتاجر المتعددة، وتتبع حالة الطلبات خطوة بخطوة.",
                  },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <CheckCircle2 size={18} className="text-emerald-600 shrink-0 mt-1" />
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm">{item.title}</h4>
                      <p className="text-xs leading-6 text-slate-500 mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-8">
              <h3 className="text-lg font-bold text-slate-900 mb-4">تواصل مع إدارة المنصة</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3 rounded-2xl bg-white p-4 border border-slate-200">
                  <Building className="text-emerald-700 shrink-0" size={20} />
                  <div>
                    <div className="text-xs text-slate-400 font-bold">المقر الرئيسي</div>
                    <div className="text-sm font-bold text-slate-800">حي الأعمال، الجزائر العاصمة، الجزائر</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl bg-white p-4 border border-slate-200">
                  <Phone className="text-emerald-700 shrink-0" size={20} />
                  <div>
                    <div className="text-xs text-slate-400 font-bold">الهاتف الموحد</div>
                    <div className="text-sm font-bold text-slate-800">+213 (0) 23 45 67 89</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-2xl bg-white p-4 border border-slate-200">
                  <Mail className="text-emerald-700 shrink-0" size={20} />
                  <div>
                    <div className="text-xs text-slate-400 font-bold">البريد الإلكتروني للشركاء</div>
                    <div className="text-sm font-bold text-slate-800">partners@ecomart.dz</div>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t text-center">
                <Link
                  href="/register"
                  className="inline-block w-full rounded-2xl bg-emerald-700 py-3 text-sm font-bold text-white shadow hover:bg-emerald-800 transition"
                >
                  ابدأ البيع على EcoMart اليوم
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <HomeFooter />
    </div>
  );
}
"use client";

import React from "react";
import { Sparkles, ShieldCheck } from "lucide-react";

interface BrandItem {
  id: string;
  name: string;
  tagline: string;
  category: string;
  badge?: string;
  accent: string;
  bgLight: string;
}

const FEATURED_BRANDS: BrandItem[] = [
  {
    id: "samsung",
    name: "SAMSUNG",
    tagline: "Galaxy & Smart Tech",
    category: "إلكترونيات وشاشات",
    badge: "الأكثر مبيعاً",
    accent: "text-blue-700",
    bgLight: "bg-blue-50/60",
  },
  {
    id: "apple",
    name: "Apple",
    tagline: "iPhone, Mac & iPad",
    category: "هواتف وحواسيب",
    badge: "فاخر",
    accent: "text-slate-900",
    bgLight: "bg-slate-100/70",
  },
  {
    id: "nike",
    name: "NIKE",
    tagline: "Just Do It",
    category: "أحذية وملابس رياضية",
    badge: "رياضة",
    accent: "text-orange-600",
    bgLight: "bg-orange-50/60",
  },
  {
    id: "adidas",
    name: "adidas",
    tagline: "Impossible is Nothing",
    category: "أزياء ومعدات",
    accent: "text-slate-800",
    bgLight: "bg-slate-100/70",
  },
  {
    id: "sony",
    name: "SONY",
    tagline: "PlayStation & Audio",
    category: "ألعاب وصوتيات",
    accent: "text-indigo-700",
    bgLight: "bg-indigo-50/60",
  },
  {
    id: "xiaomi",
    name: "Xiaomi",
    tagline: "Innovation for Everyone",
    category: "هواتف وسمارت هوم",
    badge: "قيمة ممتازة",
    accent: "text-amber-600",
    bgLight: "bg-amber-50/60",
  },
  {
    id: "dell",
    name: "DELL",
    tagline: "Alienware & XPS",
    category: "حواسيب ولابتوبات",
    accent: "text-sky-700",
    bgLight: "bg-sky-50/60",
  },
  {
    id: "lg",
    name: "LG",
    tagline: "Life's Good",
    category: "شاشات وأجهزة منزلية",
    accent: "text-rose-700",
    bgLight: "bg-rose-50/60",
  },
];

export const BrandsSection: React.FC = () => {
  return (
    <section id="brands" className="mx-auto max-w-[1500px] px-5 py-14">
      <div className="mb-10 text-center">
        <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-800 border border-emerald-200/80 px-3.5 py-1 rounded-full text-xs font-black mb-3">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>شركاء موثوقون وأصليون 100%</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
          أقوى العلامات التجارية العالمية في مكان واحد
        </h2>
        <p className="mt-2 text-sm text-slate-500 max-w-xl mx-auto font-medium">
          نوفر منتجات أصلية مع ضمان رسمي من كبرى الشركات العالمية والمحلية
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
        {FEATURED_BRANDS.map((brand) => (
          <div
            key={brand.id}
            className="group relative flex flex-col justify-between p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:shadow-xl hover:border-emerald-500/50 hover:-translate-y-1 transition-all duration-300 cursor-pointer overflow-hidden"
          >
            {/* Top Badge */}
            <div className="flex justify-between items-center mb-3">
              <span className="text-[10px] font-extrabold text-slate-400 group-hover:text-emerald-700 transition">
                أصلي ✓
              </span>
              {brand.badge && (
                <span className="text-[9px] font-black bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded-md">
                  {brand.badge}
                </span>
              )}
            </div>

            {/* Brand Logo Display */}
            <div
              className={`h-14 w-full rounded-xl ${brand.bgLight} flex items-center justify-center transition-transform duration-300 group-hover:scale-105`}
            >
              <span className={`text-lg font-black tracking-wider ${brand.accent}`}>
                {brand.name}
              </span>
            </div>

            {/* Subtext info */}
            <div className="mt-3 pt-2.5 border-t border-slate-100">
              <p className="text-[11px] font-bold text-slate-700 truncate">
                {brand.category}
              </p>
              <p className="text-[10px] text-slate-400 truncate mt-0.5">
                {brand.tagline}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default BrandsSection;

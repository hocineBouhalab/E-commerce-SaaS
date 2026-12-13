"use client";

import React, { useMemo } from "react";
import {
  Activity,
  BookOpen,
  Check,
  Gamepad2,
  House,
  Lamp,
  LayoutGrid,
  Shirt,
  Smartphone,
  Sparkles,
  Watch,
  type LucideIcon,
} from "lucide-react";
import { GLOBAL_CATEGORIES } from "@/constants/categories";
import { IProduct } from "@/interfaces/IProduct";

interface CategoriesSectionProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  products: IProduct[];
}

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Smartphone,
  Shirt,
  Home: House,
  Sparkles,
  Activity,
  Gamepad2,
  Watch,
  Lamp,
  BookOpen,
};

export const CategoriesSection: React.FC<CategoriesSectionProps> = ({
  selectedCategory,
  onSelectCategory,
  products,
}) => {
  const productCounts = useMemo(
    () =>
      products.reduce<Record<string, number>>((counts, product) => {
        counts[product.category] = (counts[product.category] || 0) + 1;
        return counts;
      }, {}),
    [products],
  );

  const selectCategory = (category: string) => {
    onSelectCategory(category);
    document
      .getElementById("products-grid")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const categories = [
    { name: "الكل", icon: LayoutGrid, count: products.length },
    ...GLOBAL_CATEGORIES.map((category) => ({
      ...category,
      icon: CATEGORY_ICONS[category.icon],
      count: productCounts[category.name] || 0,
    })),
  ];

  return (
    <section id="categories" className="mx-auto max-w-[1500px] px-5 py-14 sm:py-16">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
            <Sparkles size={14} />
            اكتشف ما يناسبك
          </span>
          <h2 className="mt-3 text-2xl font-black text-slate-900 sm:text-3xl">
            تسوق حسب الفئة
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            اختر قسماً للوصول بسرعة إلى المنتجات التي تبحث عنها
          </p>
        </div>

        <button
          onClick={() => selectCategory("الكل")}
          className="hidden shrink-0 text-sm font-bold text-emerald-700 transition hover:text-emerald-900 sm:block"
        >
          عرض جميع المنتجات ←
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5 xl:grid-cols-6">
        {categories.map((item) => {
          const isSelected = selectedCategory === item.name;
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              type="button"
              onClick={() => selectCategory(item.name)}
              aria-pressed={isSelected}
              className={`group relative flex min-h-36 flex-col items-start justify-between overflow-hidden rounded-2xl border p-4 text-right transition duration-200 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 sm:min-h-40 sm:p-5 ${
                isSelected
                  ? "border-emerald-600 bg-emerald-700 text-white shadow-md shadow-emerald-900/10"
                  : "border-slate-200 bg-white text-slate-800 hover:border-emerald-300"
              }`}
            >
              <span
                className={`flex h-11 w-11 items-center justify-center rounded-xl transition ${
                  isSelected
                    ? "bg-white/15 text-white"
                    : "bg-emerald-50 text-emerald-700 group-hover:bg-emerald-100"
                }`}
              >
                <Icon size={22} strokeWidth={1.8} />
              </span>

              {isSelected && (
                <span className="absolute left-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-white text-emerald-700">
                  <Check size={14} strokeWidth={3} />
                </span>
              )}

              <span className="mt-5">
                <span className="block text-sm font-black sm:text-base">
                  {item.name === "الكل" ? "كل المنتجات" : item.name}
                </span>
                <span
                  className={`mt-1 block text-xs ${
                    isSelected ? "text-emerald-100" : "text-slate-500"
                  }`}
                >
                  {item.count} منتج
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default CategoriesSection;

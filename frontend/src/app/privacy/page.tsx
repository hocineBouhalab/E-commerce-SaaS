"use client";

import React from "react";
import Link from "next/link";
import { ShoppingCart, Shield, ArrowRight, Lock, Eye, FileText, CheckCircle } from "lucide-react";
import HomeFooter from "@/components/home/HomeFooter";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dir-rtl">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-4">
          <Link href="/home" className="flex items-center gap-2 text-2xl font-black text-emerald-700">
            <span>EcoMart</span>
            <span className="rounded-xl bg-emerald-700 p-2 text-white shadow-md">
              <ShoppingCart size={18} />
            </span>
          </Link>
          <Link
            href="/home"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-emerald-700 transition"
          >
            <ArrowRight size={16} /> العودة للتسوق
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <div className="mx-auto max-w-[1000px] px-6 py-16">
        <div className="mb-10 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <Shield size={32} />
          </div>
          <h1 className="text-3xl font-black text-slate-900 sm:text-4xl">
            سياسة الخصوصية وشروط الاستخدام
          </h1>
          <p className="mt-3 text-sm text-slate-500">
            آخر تحديث: نوفمبر 2026 · وثيقة رسمية لحماية بيانات المستهلكين والتجار في منصة EcoMart
          </p>
        </div>

        <div className="space-y-8 rounded-3xl border border-slate-200 bg-white p-8 sm:p-12 shadow-xs leading-8 text-slate-700">
          <section>
            <div className="flex items-center gap-2 text-lg font-bold text-slate-900 mb-3">
              <Lock className="text-emerald-700" size={20} />
              <h3>1. التزامنا بحماية البيانات والخصوصية</h3>
            </div>
            <p className="text-sm">
              نلتزم في منصة EcoMart بحماية سرية وأمان البيانات الشخصية لجميع المستخدمين (المتسوقين، التجار، والمدراء). تطبق المنصة تشفيراً معيارياً من طرف إلى طرف لجميع الاتصالات الحساسة والمعلومات المصرفية والكلمات السرية.
            </p>
          </section>

          <section>
            <div className="flex items-center gap-2 text-lg font-bold text-slate-900 mb-3">
              <Eye className="text-emerald-700" size={20} />
              <h3>2. البيانات التي يتم جمعها</h3>
            </div>
            <p className="text-sm">
              نقوم بجمع البيانات الضرورية فقط لضمان دقة تنفيذ وتوصيل الطلبات:
            </p>
            <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-slate-600">
              <li>الاسم ورقم الهاتف للتواصل أثناء التوصيل.</li>
              <li>عنوان الشحن (الولاية، البلدية، وتفاصيل العنوان الدقيق).</li>
              <li>سجل الطلبات والمنتجات المشتراة لتسهيل إدارة الضمان وخدمة ما بعد البيع.</li>
              <li>لا يتم تخزين أي أرقام بطاقات دفع بنكية على خوادمنا؛ بل تُعالج عبر بوابات الدفع الرسمية المعتمدة.</li>
            </ul>
          </section>

          <section>
            <div className="flex items-center gap-2 text-lg font-bold text-slate-900 mb-3">
              <FileText className="text-emerald-700" size={20} />
              <h3>3. حقوق المستهلك وسياسة الاسترجاع (58 ولاية)</h3>
            </div>
            <p className="text-sm">
              وفقاً للقوانين المعمول بها في التجارة الإلكترونية، يحق للزبون:
            </p>
            <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-slate-600">
              <li>معاينة المنتج والتحقق من مطابقته للوصف قبل إتمام عملية الدفع عند الاستلام.</li>
              <li>طلب استبدال أو استرجاع المنتج في حال وجود عيب مصنعي أو تلف خلال فترة الاسترجاع المحددة لكل متجر.</li>
              <li>استرداد كامل المبلغ المدفوع في حال إلغاء الطلب قبل الشحن أو ثبوت عدم مطابقة السلعة.</li>
            </ul>
          </section>

          <section>
            <div className="flex items-center gap-2 text-lg font-bold text-slate-900 mb-3">
              <CheckCircle className="text-emerald-700" size={20} />
              <h3>4. مسؤولية المتاجر المستقلة (Vendor Obligations)</h3>
            </div>
            <p className="text-sm">
              كل تاجر على منصة EcoMart يلتزم بتقديم منتجات أصلية ذات جودة مضمونة، وتوفير معلومات شفافة حول الأسعار والضمان وتكلفة التوصيل. تخضع جميع المتاجر لمراجعة صارمة من قِبل إدارة المنصة قبل اعتمادها.
            </p>
          </section>

          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 text-xs text-emerald-900 leading-relaxed">
            لأي استفسار بخصوص سياسة الخصوصية أو ممارسة حقوقك في تعديل أو حذف بياناتك، يرجى التواصل مباشرة مع المسؤول الأمني للمنصة عبر:{" "}
            <strong className="text-emerald-800">privacy@ecomart.dz</strong>
          </div>
        </div>
      </div>

      <HomeFooter />
    </div>
  );
}
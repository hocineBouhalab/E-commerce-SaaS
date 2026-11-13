"use client";

import Link from "next/link";
import { useAuthStore } from "@/stores/useAuthStore";
import { UserCircle2, ShoppingBag, MapPin, Bell, ChevronLeft, ShieldCheck } from "lucide-react";

export default function ProfilePage() {
  const { user } = useAuthStore();

  return (
    <div className="min-h-screen bg-slate-50 dir-rtl pb-16">
      <header className="border-b border-slate-200 bg-white sticky top-0 z-40">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link href="/" className="flex items-center gap-2 text-lg font-black text-slate-900">
            <ChevronLeft className="h-5 w-5" />
            العودة للرئيسية
          </Link>
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <UserCircle2 className="h-6 w-6" />
            </div>
            <div className="text-right">
              <p className="text-sm font-black text-slate-900">{user?.name || "المستخدم"}</p>
              <p className="text-xs text-slate-500">{user?.email || "user@example.com"}</p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10">
        <div className="mb-8">
          <p className="text-sm font-bold text-emerald-700">حسابي</p>
          <h1 className="mt-2 text-3xl font-black text-slate-900">إعدادات الملف الشخصي</h1>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <Link href="/profile/orders" className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-emerald-200 hover:shadow-md">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
              <ShoppingBag className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-black text-slate-900">طلباتي</h2>
            <p className="mt-2 text-sm text-slate-500">متابعة الطلبات الحالية والسابقة</p>
          </Link>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
              <MapPin className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-black text-slate-900">العناوين</h2>
            <p className="mt-2 text-sm text-slate-500">إدارة عناوين التوصيل المفضلة</p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
              <Bell className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-black text-slate-900">الإشعارات</h2>
            <p className="mt-2 text-sm text-slate-500">تفعيل التنبيهات والعروض الجديدة</p>
          </div>
        </div>

        <div className="mt-8 rounded-3xl border border-emerald-100 bg-emerald-50 p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-emerald-700 shadow-sm">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900">حساب آمن</h3>
              <p className="text-sm text-slate-600">جميع بياناتك محمية ومشفرة داخل منظومة التطبيق</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

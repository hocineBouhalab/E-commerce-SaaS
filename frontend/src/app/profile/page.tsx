"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/useAuthStore";
import authService from "@/services/authService";
import {
  UserCircle2,
  ShoppingBag,
  MapPin,
  Bell,
  ChevronLeft,
  ShieldCheck,
  User,
  Phone,
  Mail,
  Save,
  CheckCircle2,
  AlertCircle,
  Lock,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function ProfilePage() {
  const { user, setUser } = useAuthStore();
  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setPhone(user.phone || "");
    }
  }, [user]);

  const showToast = (type: "success" | "error", text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 3500);
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast("error", "يرجى إدخال الاسم كاملاً");
      return;
    }

    setLoading(true);
    try {
      const updatedUser = await authService.updateMe({ name, phone });
      setUser(updatedUser);
      showToast("success", "تم تحديث بيانات ملفك الشخصي بنجاح!");
    } catch (err: any) {
      showToast("error", err.message || "فشل في تحديث البيانات");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dir-rtl pb-20 font-sans">
      {/* Toast Notification */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-6 left-1/2 z-50 rounded-2xl border px-6 py-3.5 text-sm font-bold shadow-xl flex items-center gap-2.5 ${
              feedback.type === "success"
                ? "bg-white border-emerald-200 text-emerald-800"
                : "bg-white border-rose-200 text-rose-800"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-600" />
            )}
            {feedback.text}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-40">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link
            href="/home"
            className="flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-emerald-700 transition"
          >
            <ChevronLeft className="h-4 w-4" />
            العودة للرئيسية
          </Link>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100 font-black">
              {user?.name?.[0]?.toUpperCase() || <UserCircle2 className="h-5 w-5" />}
            </div>
            <div className="text-right">
              <p className="text-sm font-black text-slate-900">{user?.name || "المستخدم"}</p>
              <p className="text-xs text-slate-500">{user?.email || "user@example.com"}</p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10 space-y-8">
        <div>
          <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider">حسابي</p>
          <h1 className="mt-1 text-3xl font-black text-slate-900">إعدادات الملف الشخصي</h1>
          <p className="text-sm text-slate-500 mt-1">
            إدارة بياناتك الشخصية، متابعة سجل طلباتك، وإعدادات الأمان.
          </p>
        </div>

        {/* Quick Nav Cards */}
        <div className="grid gap-5 md:grid-cols-3">
          <Link
            href="/profile/orders"
            className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-xs transition-all hover:-translate-y-1 hover:border-emerald-300 hover:shadow-md"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 group-hover:scale-110 transition-transform">
              <ShoppingBag className="h-6 w-6" />
            </div>
            <h2 className="text-base font-black text-slate-900">طلباتي</h2>
            <p className="mt-1 text-xs text-slate-500">متابعة مسار الشحنات وحالات الطلبات في الوقت الفعلي</p>
          </Link>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
              <MapPin className="h-6 w-6" />
            </div>
            <h2 className="text-base font-black text-slate-900">عناوين التوصيل</h2>
            <p className="mt-1 text-xs text-slate-500">الولايات والبلديات المحفوظة للتوصيل السريع (58 ولاية)</p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
              <Bell className="h-6 w-6" />
            </div>
            <h2 className="text-base font-black text-slate-900">الإشعارات</h2>
            <p className="mt-1 text-xs text-slate-500">تنبيهات حالة الطلبات والعروض الترويجية الجديدة</p>
          </div>
        </div>

        {/* Profile Edit Form Card */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs">
          <div className="mb-6 pb-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <User className="w-5 h-5 text-emerald-700" />
                البيانات الأساسية
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">تحديث الاسم ورقم الهاتف المستخدم في الشحن</p>
            </div>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-5 max-w-2xl">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                الاسم الكامل
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: محمد بلقاسم"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  رقم الهاتف (الجزائر)
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+213 555 12 34 56"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition dir-ltr text-right"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  البريد الإلكتروني (غير قابل للتعديل)
                </label>
                <div className="relative">
                  <input
                    type="email"
                    disabled
                    value={user?.email || ""}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-400 outline-none cursor-not-allowed"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white rounded-2xl text-xs font-bold flex items-center gap-2 shadow-md shadow-emerald-700/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                <Save className="w-4 h-4" />
                {loading ? "جاري الحفظ..." : "حفظ التعديلات"}
              </button>
            </div>
          </form>
        </div>

        {/* Security Info Card */}
        <div className="rounded-3xl border border-emerald-100 bg-emerald-50/60 p-6 shadow-xs flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-emerald-700 shadow-xs shrink-0">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900">حماية وتشفير البيانات</h3>
            <p className="text-xs text-slate-600 mt-0.5">
              بياناتك مشفرة بالكامل ومعزولة بأحدث بروتوكولات الأمان (JWT HttpOnly Cookies & 256-bit SSL).
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

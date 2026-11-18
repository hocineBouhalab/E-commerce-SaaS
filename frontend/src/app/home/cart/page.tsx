"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import cartService from "@/services/cartService";
import { formatImageUrl } from "@/lib/imageHelper";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShieldCheck,
  CreditCard,
  Sparkles,
  Lock,
} from "lucide-react";

export default function CartPage() {
  const [cart, setCart] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updatingItemId, setUpdatingItemId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [couponCode, setCouponCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState<number>(0);
  const [couponError, setCouponError] = useState<string | null>(null);
  const pathname = usePathname();

  const showToast = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(null), 3000);
  };

  const handleApplyCoupon = () => {
    setCouponError(null);
    const code = couponCode.trim().toUpperCase();
    if (!code) return;

    if (code === "WELCOME10" || code === "SAAS10" || code === "DZ2026") {
      setAppliedDiscount(0.1);
      showToast("🎉 تم تطبيق كود الخصم 10% بنجاح!");
    } else {
      setCouponError("رمز القسيمة غير صالح أو منتهي الصلاحية");
      showToast("عذراً، هذا الرمز غير صالح");
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedDiscount(0);
    setCouponCode("");
    setCouponError(null);
    showToast("تمت إزالة كود الخصم");
  };

  const fetchCart = async () => {
    try {
      const cartData = await cartService.getCart();
      setCart(cartData);
    } catch (error: any) {
      showToast(error.message || "فشل في جلب سلة المشتريات");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, [pathname]);

  const handleUpdateCartItem = async (action: string, productId: string) => {
    setUpdatingItemId(productId);
    try {
      const updatedCart = await cartService.updateCartItem(action, productId);
      setCart(updatedCart);
    } catch (error: any) {
      showToast(error.message || "فشل في تحديث كمية المنتج");
    } finally {
      setUpdatingItemId(null);
    }
  };

  const handleRemoveCartItem = async (productId: string) => {
    setUpdatingItemId(productId);
    try {
      const updatedCart = await cartService.removeCartItem(productId);
      setCart(updatedCart);
      showToast("تم حذف المنتج من السلة بنجاح");
    } catch (error: any) {
      showToast(error.message || "فشل في حذف المنتج");
    } finally {
      setUpdatingItemId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans">
        <ShoppingCart className="w-12 h-12 text-emerald-600 animate-bounce mb-4" />
        <div className="h-2 w-48 bg-slate-200 rounded-full overflow-hidden">
          <div className="h-full bg-emerald-600 w-1/2 rounded-full animate-pulse"></div>
        </div>
      </div>
    );
  }

  const isEmpty = !cart || !cart.items || cart.items.length === 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dir-rtl pt-24 pb-20 font-sans">
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-24 left-1/2 z-50 rounded-2xl border border-emerald-200 bg-white px-6 py-4 text-sm font-bold text-slate-900 shadow-xl flex items-center gap-3"
          >
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            {message}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-6 border-b border-slate-200">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-3">
              سلة المشتريات{" "}
              <span className="bg-emerald-100 text-emerald-800 text-xs font-black px-3 py-1 rounded-full">
                {cart?.items?.reduce((acc: number, item: any) => acc + (item.quantity || 1), 0) || 0} عناصر
              </span>
            </h1>
            <p className="text-slate-500 mt-1 text-sm font-medium">
              راجع طلباتك قبل المتابعة للدفع الآمن والتوصيل السريع.
            </p>
          </div>
          <Link
            href="/home"
            className="flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-emerald-700 transition-colors group"
          >
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform rotate-180" />
            متابعة التسوق
          </Link>
        </div>

        {isEmpty ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white border border-slate-200/80 rounded-3xl text-center px-4 shadow-sm">
            <div className="w-24 h-24 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-6">
              <ShoppingCart className="w-12 h-12" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-2">سلتك فارغة تماماً!</h2>
            <p className="text-slate-500 mb-8 max-w-md text-sm">
              لم تقم بإضافة أي منتجات إلى سلة التسوق الخاصة بك بعد. استكشف أفضل العروض والمنتجات وابدأ التسوق الآن.
            </p>
            <Link
              href="/home"
              className="rounded-2xl bg-emerald-600 hover:bg-emerald-700 px-8 py-3.5 font-bold text-white shadow-lg shadow-emerald-600/25 hover:scale-105 transition-all flex items-center gap-2"
            >
              تصفح المنتجات الآن <ArrowRight className="w-4 h-4 rotate-180" />
            </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8 items-start">
            {/* Cart Items List */}
            <div className="flex-1 w-full space-y-4">
              <AnimatePresence>
                {cart?.items.map((item: any) => {
                  const product = item.product;
                  if (!product) return null;
                  const isBusy = updatingItemId === product._id;
                  const itemPrice = product.discountPrice || product.price || item.price || 0;

                  return (
                    <motion.div
                      layout
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95, height: 0, margin: 0 }}
                      key={product._id}
                      className={`bg-white p-5 rounded-3xl flex flex-col sm:flex-row items-center gap-5 border transition-all duration-200 shadow-sm ${
                        isBusy
                          ? "border-emerald-300 opacity-70"
                          : "border-slate-200/80 hover:border-slate-300 hover:shadow-md"
                      }`}
                    >
                      <Link
                        href={`/shop/${(product.shop as any)?.slug || (product.shop as any)?._id || "store"}/${product._id}`}
                        className="relative h-28 w-28 shrink-0 rounded-2xl bg-slate-50 overflow-hidden border border-slate-100 block group/img"
                      >
                        {product.images?.[0] ? (
                          <Image
                            src={formatImageUrl(product.images[0])}
                            alt={product.name || "منتج"}
                            fill
                            className="object-cover transition-transform duration-300 group-hover/img:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xs text-slate-400 font-bold">
                            صورة
                          </div>
                        )}
                      </Link>

                      <div className="flex-1 w-full flex flex-col justify-between h-full py-1">
                        <div className="flex justify-between items-start gap-4">
                          <div>
                            <Link
                              href={`/shop/${(product.shop as any)?.slug || (product.shop as any)?._id || "store"}/${product._id}`}
                            >
                              <h3 className="font-bold text-base text-slate-900 hover:text-emerald-700 transition-colors line-clamp-1">
                                {product.name}
                              </h3>
                            </Link>
                            <p className="text-xs text-slate-500 mt-1">
                              البائع:{" "}
                              <span className="font-bold text-slate-700">
                                {(product.shop as any)?.name || "متجر معتمد"}
                              </span>
                            </p>
                          </div>

                          <div className="text-left shrink-0">
                            <p className="font-black text-lg text-emerald-700">
                              {itemPrice.toLocaleString()} د.ج
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between mt-5 pt-3 border-t border-slate-100">
                          <button
                            disabled={isBusy}
                            onClick={() => handleRemoveCartItem(product._id)}
                            className="flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 px-3 py-1.5 rounded-xl transition duration-200 disabled:opacity-50"
                          >
                            <Trash2 className="w-4 h-4" />
                            <span>حذف</span>
                          </button>

                          <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl p-1">
                            <button
                              disabled={isBusy}
                              onClick={() => handleUpdateCartItem("decrease", product._id)}
                              className="w-7 h-7 flex items-center justify-center bg-white hover:bg-emerald-600 hover:text-white rounded-lg text-slate-700 border border-slate-200 disabled:opacity-40 transition shadow-xs"
                              aria-label="تقليل الكمية"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-6 text-center font-bold text-sm text-slate-900">
                              {item.quantity}
                            </span>
                            <button
                              disabled={isBusy || item.quantity >= (product.stock || 999)}
                              onClick={() => handleUpdateCartItem("increase", product._id)}
                              className="w-7 h-7 flex items-center justify-center bg-white hover:bg-emerald-600 hover:text-white rounded-lg text-slate-700 border border-slate-200 disabled:opacity-40 transition shadow-xs"
                              aria-label="زيادة الكمية"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            {/* Sticky Order Summary Sidebar */}
            <div className="w-full lg:w-[360px] shrink-0 sticky top-28">
              <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm relative overflow-hidden">
                <h2 className="text-base font-black text-slate-900 mb-5 flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4 text-emerald-600" /> ملخص الطلب
                </h2>

                <div className="space-y-3.5 text-xs font-medium">
                  <div className="flex justify-between text-slate-600">
                    <span>
                      المجموع الفرعي ({cart?.items?.reduce((acc: number, item: any) => acc + (item.quantity || 1), 0)} عناصر)
                    </span>
                    <span className="text-slate-900 font-bold">
                      {(cart?.totalPrice ?? 0).toLocaleString()} د.ج
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>رسوم التوصيل (تقديرية)</span>
                    <span className="text-emerald-700 font-extrabold bg-emerald-50 px-2 py-0.5 rounded-md">
                      مجاناً
                    </span>
                  </div>

                  {appliedDiscount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-100 items-center">
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                        <span>خصم القسيمة ({appliedDiscount * 100}%)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span>
                          -{Math.round((cart?.totalPrice ?? 0) * appliedDiscount).toLocaleString()} د.ج
                        </span>
                        <button
                          onClick={handleRemoveCoupon}
                          className="text-slate-400 hover:text-rose-600 transition"
                          title="إزالة الكود"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Coupon Input */}
                  <div className="space-y-1 pt-1">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="جرب كود: WELCOME10"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleApplyCoupon()}
                        className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none focus:bg-white focus:border-emerald-600 transition uppercase"
                      />
                      <button
                        onClick={handleApplyCoupon}
                        className="bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition shadow-xs"
                      >
                        تطبيق
                      </button>
                    </div>
                    {couponError && (
                      <p className="text-[11px] text-rose-600 font-medium px-1">
                        {couponError}
                      </p>
                    )}
                  </div>

                  <div className="h-px bg-slate-100 my-4"></div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm font-bold text-slate-900">الإجمالي الكلي</span>
                    <span className="text-2xl font-black text-emerald-700">
                      {Math.max(
                        0,
                        (cart?.totalPrice ?? 0) -
                          Math.round((cart?.totalPrice ?? 0) * appliedDiscount)
                      ).toLocaleString()}{" "}
                      د.ج
                    </span>
                  </div>
                </div>

                <Link
                  href="/home/checkout"
                  className="mt-6 w-full block text-center rounded-2xl bg-emerald-600 hover:bg-emerald-700 py-3.5 font-bold text-white shadow-lg shadow-emerald-600/25 hover:shadow-xl hover:shadow-emerald-600/35 transition-all duration-300 active:scale-[0.98]"
                >
                  متابعة للدفع الآمن
                </Link>

                <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500 font-medium">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  تسوق آمن 100% ومحمي بتشفير متقدم
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

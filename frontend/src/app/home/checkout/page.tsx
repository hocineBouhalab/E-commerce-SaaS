"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/stores/useAuthStore";
import cartService from "@/services/cartService";
import orderService from "@/services/orderService";
import { formatImageUrl } from "@/lib/imageHelper";
import { ALGERIAN_WILAYAS } from "@/constants/wilayas";
import { motion, AnimatePresence } from "framer-motion";
import {
  MapPin,
  CreditCard,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  Truck,
  Wallet,
  Check,
  Building2,
  Phone,
  User,
  ShoppingBag,
  ArrowLeft,
  Lock,
} from "lucide-react";

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [cart, setCart] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "CARD">("COD");
  const [shopOrderMethod, setShopOrderMethod] = useState<
    "COD" | "CARD" | "BOTH" | "CONFLICT"
  >("BOTH");
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    wilaya: "16 - الجزائر العاصمة",
    baladiya: "",
    addressDetail: "",
  });

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const cartData = await cartService.getCart();
        if (!cartData || !cartData.items || cartData.items.length === 0) {
          router.push("/home/cart");
          return;
        }

        // 1. استخراج طرق الدفع المتاحة لكل متجر في السلة
        let allowedMethods = ["COD", "CARD"];

        cartData.items.forEach((item: any) => {
          const shopMethod =
            item.shop?.orderMethod ||
            item.product?.shop?.orderMethod ||
            "BOTH";

          if (shopMethod === "COD") {
            allowedMethods = allowedMethods.filter((m) => m !== "CARD");
          } else if (shopMethod === "CARD") {
            allowedMethods = allowedMethods.filter((m) => m !== "COD");
          }
        });

        // 2. التحقق من وجود تعارض
        if (allowedMethods.length === 0) {
          setError(
            "عذراً، توجد منتجات في سلتك من متاجر تختلف في طرق الدفع المدعومة (بعضها لا يقبل إلا الدفع عند الاستلام والآخر بالبطاقة فقط). يرجى تقسيم طلبك."
          );
          setShopOrderMethod("CONFLICT");
        } else if (
          allowedMethods.includes("COD") &&
          allowedMethods.includes("CARD")
        ) {
          setShopOrderMethod("BOTH");
          setPaymentMethod("COD");
        } else if (allowedMethods.includes("COD")) {
          setShopOrderMethod("COD");
          setPaymentMethod("COD");
        } else {
          setShopOrderMethod("CARD");
          setPaymentMethod("CARD");
        }

        setCart(cartData);
      } catch (err: Error | any) {
        setError("حدث خطأ أثناء تحميل السلة");
      } finally {
        setLoading(false);
      }
    };
    fetchCart();
  }, [router]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (
        !formData.fullName ||
        !formData.phone ||
        !formData.wilaya ||
        !formData.baladiya
      ) {
        setError("يرجى تعبئة جميع الحقول المطلوبة للتوصيل (*)");
        return;
      }
    }
    setError(null);
    setStep((prev) => prev + 1);
  };

  const handleSubmitOrder = async () => {
    if (!user) {
      setError("يرجى تسجيل الدخول أو إنشاء حساب لإتمام طلبك ومتابعة شحنته");
      router.push("/login?redirect=/home/checkout");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const res = await orderService.createOrder({
        shippingAddress: formData,
        paymentMethod: paymentMethod,
      });
      router.push(`/orders/success?orderId=${res.order._id}`);
    } catch (err: Error | any) {
      setError(err.message || "فشل في تسجيل الطلب، يرجى المحاولة لاحقاً");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin"></div>
          <p className="text-sm font-bold text-slate-500">جاري تجهيز صفحة الدفع...</p>
        </div>
      </div>
    );
  }

  const steps = [
    { id: 1, name: "معلومات التوصيل", icon: <MapPin className="w-5 h-5" /> },
    { id: 2, name: "طريقة الدفع", icon: <CreditCard className="w-5 h-5" /> },
    { id: 3, name: "مراجعة وتأكيد", icon: <CheckCircle2 className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dir-rtl pt-20 pb-20 font-sans">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Navigation Breadcrumb */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/home/cart"
            className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-emerald-700 transition"
          >
            <ArrowRight className="w-4 h-4 rotate-180" />
            العودة إلى السلة
          </Link>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100">
            <Lock className="w-3.5 h-3.5" />
            دفع آمن ومشفّر 256-bit
          </div>
        </div>

        {/* Guest Warning / Login Prompt */}
        {!user && (
          <div className="mb-8 p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center shrink-0 text-amber-700">
                <User className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-sm text-slate-900">
                  أنت تتسوق كزائر غير مسجل
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  سجّل الدخول لتأكيد الطلب وتتبع الشحنة بنقرة واحدة وحفظ سلتك بأمان.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
              <Link
                href="/login?redirect=/home/checkout"
                className="flex-1 sm:flex-none px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition shadow-xs text-center"
              >
                تسجيل الدخول
              </Link>
              <Link
                href="/register?redirect=/home/checkout"
                className="flex-1 sm:flex-none px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition text-center"
              >
                حساب جديد
              </Link>
            </div>
          </div>
        )}

        {/* Wizard Stepper Header */}
        <div className="mb-10 text-center">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mb-2">
            إتمام عملية الشراء بأمان
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            خطوات بسيطة وسريعة لتوصيل طلبك إلى باب منزلك في أي مكان في الجزائر
          </p>

          <div className="relative flex justify-between max-w-xl mx-auto mt-8">
            <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-200 -translate-y-1/2 z-0 rounded-full"></div>
            <div
              className="absolute top-1/2 right-0 h-1 bg-emerald-600 -translate-y-1/2 z-0 transition-all duration-500 rounded-full"
              style={{ width: `${((step - 1) / (steps.length - 1)) * 100}%` }}
            ></div>

            {steps.map((s) => {
              const isActive = step >= s.id;
              const isCurrent = step === s.id;
              return (
                <div
                  key={s.id}
                  className="relative z-10 flex flex-col items-center gap-2"
                >
                  <div
                    className={`w-11 h-11 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                      isActive
                        ? "bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-600/30 font-bold"
                        : "bg-white border-slate-300 text-slate-400"
                    }`}
                  >
                    {s.icon}
                  </div>
                  <span
                    className={`text-xs font-bold ${
                      isCurrent
                        ? "text-emerald-700"
                        : isActive
                        ? "text-slate-700"
                        : "text-slate-400"
                    }`}
                  >
                    {s.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Global Error Banner */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 max-w-4xl mx-auto rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-bold text-rose-700 text-center shadow-sm"
          >
            {error}
          </motion.div>
        )}

        {/* Main Grid: Steps on Left, Order Summary on Right */}
        <div className="flex flex-col lg:flex-row gap-8 max-w-5xl mx-auto items-start">
          {/* Main Wizard Step Box */}
          <div className="flex-1 w-full">
            <AnimatePresence mode="wait">
              {/* STEP 1: DELIVERY INFO */}
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-sm"
                >
                  <div className="flex items-center gap-3 pb-5 mb-6 border-b border-slate-100">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                      <Truck className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-lg font-black text-slate-900">
                        عنوان وبيانات التوصيل
                      </h2>
                      <p className="text-xs text-slate-500">
                        يرجى إدخال معلومات دقيقة لضمان وصول المندوب إليك سريعاً
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Full Name */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-2">
                        الاسم واللقب <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleChange}
                          required
                          placeholder="مثال: محمد بن علي"
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pr-10 pl-4 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 outline-none transition-all"
                        />
                        <User className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>

                    {/* Phone Number */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-2">
                        رقم الهاتف للتواصل <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          required
                          placeholder="0550 00 00 00"
                          dir="ltr"
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pr-10 pl-4 text-sm text-slate-900 placeholder:text-slate-400 text-right focus:bg-white focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 outline-none transition-all"
                        />
                        <Phone className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>

                    {/* Wilaya Selection */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-2">
                        الولاية (58 ولاية) <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <select
                          name="wilaya"
                          value={formData.wilaya}
                          onChange={handleChange}
                          required
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pr-10 pl-4 text-sm text-slate-900 focus:bg-white focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 outline-none transition-all cursor-pointer"
                        >
                          {ALGERIAN_WILAYAS.map((w) => (
                            <option key={w.code} value={w.arName}>
                              {w.arName}
                            </option>
                          ))}
                        </select>
                        <MapPin className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>

                    {/* Baladiya */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-2">
                        البلدية أو الحي <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          name="baladiya"
                          value={formData.baladiya}
                          onChange={handleChange}
                          required
                          placeholder="مثال: باب الزوار / سيدي يحيى"
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3.5 pr-10 pl-4 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 outline-none transition-all"
                        />
                        <Building2 className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>

                    {/* Detailed Address */}
                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 mb-2">
                        العنوان التفصيلي وملاحظات لمندوب التوصيل (اختياري)
                      </label>
                      <textarea
                        name="addressDetail"
                        rows={3}
                        value={formData.addressDetail}
                        onChange={handleChange}
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10 outline-none transition-all resize-none"
                        placeholder="مثال: حي الصنوبر البحري، عمارة 12، الطابق الثالث، بجوار مسجد القدس..."
                      ></textarea>
                    </div>
                  </div>

                  <div className="mt-8 flex justify-end">
                    {shopOrderMethod !== "CONFLICT" && (
                      <button
                        onClick={handleNextStep}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3.5 rounded-2xl font-bold shadow-lg shadow-emerald-600/25 hover:shadow-xl hover:shadow-emerald-600/35 transition-all duration-300 flex items-center gap-2 active:scale-95"
                      >
                        <span>متابعة لاختيار الدفع</span>
                        <ArrowLeft className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </motion.div>
              )}

              {/* STEP 2: PAYMENT METHOD */}
              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-sm"
                >
                  <div className="flex items-center gap-3 pb-5 mb-6 border-b border-slate-100">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                      <Wallet className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-lg font-black text-slate-900">
                        طريقة الدفع المفضلة
                      </h2>
                      <p className="text-xs text-slate-500">
                        اختر طريقة الدفع المناسبة لك لإتمام الطلب
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {/* Option 1: Cash on Delivery (COD) */}
                    {shopOrderMethod !== "CARD" && (
                      <label
                        className={`block cursor-pointer rounded-2xl border-2 p-5 transition-all duration-300 ${
                          paymentMethod === "COD"
                            ? "border-emerald-600 bg-emerald-50/60 shadow-sm"
                            : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50"
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <input
                            type="radio"
                            name="payment"
                            checked={paymentMethod === "COD"}
                            onChange={() => setPaymentMethod("COD")}
                            className="hidden"
                          />
                          <div
                            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                              paymentMethod === "COD"
                                ? "border-emerald-600 bg-emerald-600 text-white"
                                : "border-slate-300 bg-white"
                            }`}
                          >
                            {paymentMethod === "COD" && (
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            )}
                          </div>

                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-black text-slate-900 text-base">
                                الدفع عند الاستلام (COD)
                              </h3>
                              <span className="bg-emerald-100 text-emerald-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                                الأكثر تفضيلاً
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-1">
                              ادفع نقداً لمندوب الشحن بعد معاينة واستلام طلبيتك بكل راحة وأمان.
                            </p>
                          </div>

                          <div className="w-12 h-12 bg-emerald-100/70 rounded-2xl flex items-center justify-center text-xl shrink-0">
                            💵
                          </div>
                        </div>
                      </label>
                    )}

                    {/* Option 2: Card (Dahabia / CIB) */}
                    {shopOrderMethod !== "COD" && (
                      <label
                        className={`block cursor-pointer rounded-2xl border-2 p-5 transition-all duration-300 ${
                          paymentMethod === "CARD"
                            ? "border-emerald-600 bg-emerald-50/60 shadow-sm"
                            : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50"
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <input
                            type="radio"
                            name="payment"
                            checked={paymentMethod === "CARD"}
                            onChange={() => setPaymentMethod("CARD")}
                            className="hidden"
                          />
                          <div
                            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                              paymentMethod === "CARD"
                                ? "border-emerald-600 bg-emerald-600 text-white"
                                : "border-slate-300 bg-white"
                            }`}
                          >
                            {paymentMethod === "CARD" && (
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                            )}
                          </div>

                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-black text-slate-900 text-base">
                                البطاقة الذهبية / CIB
                              </h3>
                              <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                                دفع إلكتروني سريع
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-1">
                              ادفع فورياً عبر بوابة الدفع الوطنية الآمنة والمشفرة من بريد الجزائر.
                            </p>
                          </div>

                          <div className="w-12 h-12 bg-amber-100/70 text-amber-800 rounded-2xl flex items-center justify-center font-bold text-xs shrink-0">
                            💳 CIB
                          </div>
                        </div>

                        {/* Interactive Card Input Preview */}
                        <AnimatePresence>
                          {paymentMethod === "CARD" && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className="mt-5 pt-4 border-t border-slate-200/80"
                            >
                              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                                <div className="col-span-2">
                                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                                    رقم البطاقة (الذهبية أو البنكية)
                                  </label>
                                  <input
                                    type="text"
                                    placeholder="XXXX XXXX XXXX XXXX"
                                    maxLength={19}
                                    className="w-full bg-white border border-slate-200 rounded-xl py-2.5 px-3 text-xs text-slate-900 focus:border-emerald-600 outline-none dir-ltr font-mono"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                                    تاريخ الانتهاء
                                  </label>
                                  <input
                                    type="text"
                                    placeholder="MM/YY"
                                    maxLength={5}
                                    className="w-full bg-white border border-slate-200 rounded-xl py-2.5 px-3 text-xs text-slate-900 focus:border-emerald-600 outline-none dir-ltr font-mono"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                                    رمز الأمان CVC
                                  </label>
                                  <input
                                    type="password"
                                    placeholder="•••"
                                    maxLength={3}
                                    className="w-full bg-white border border-slate-200 rounded-xl py-2.5 px-3 text-xs text-slate-900 focus:border-emerald-600 outline-none dir-ltr font-mono"
                                  />
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </label>
                    )}
                  </div>

                  <div className="mt-8 flex justify-between">
                    <button
                      onClick={() => setStep(1)}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-6 py-3 rounded-2xl font-bold transition active:scale-95"
                    >
                      الرجوع للخلف
                    </button>
                    <button
                      onClick={handleNextStep}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3.5 rounded-2xl font-bold shadow-lg shadow-emerald-600/25 hover:shadow-xl hover:shadow-emerald-600/35 transition-all duration-300 flex items-center gap-2 active:scale-95"
                    >
                      <span>مراجعة الطلب</span>
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              )}

              {/* STEP 3: REVIEW & CONFIRM */}
              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/80 shadow-sm"
                >
                  <div className="flex items-center gap-3 pb-5 mb-6 border-b border-slate-100">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-lg font-black text-slate-900">
                        مراجعة وتأكيد الطلب
                      </h2>
                      <p className="text-xs text-slate-500">
                        تحقق من بيانات الشحن والدفع قبل إرسال طلبك للبائعين
                      </p>
                    </div>
                  </div>

                  {/* Shipping Info Card */}
                  <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200/80 mb-5">
                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
                      <h3 className="font-black text-slate-800 text-sm flex items-center gap-2">
                        <Truck className="w-4 h-4 text-emerald-600" />
                        بيانات التوصيل
                      </h3>
                      <button
                        onClick={() => setStep(1)}
                        className="text-xs font-bold text-emerald-700 hover:underline"
                      >
                        تعديل
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="text-slate-500">الاسم واللقب:</span>{" "}
                        <span className="text-slate-900 font-bold block mt-0.5">
                          {formData.fullName}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">رقم الهاتف:</span>{" "}
                        <span className="text-slate-900 font-bold block mt-0.5" dir="ltr">
                          {formData.phone}
                        </span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-slate-500">العنوان:</span>{" "}
                        <span className="text-slate-900 font-bold block mt-0.5">
                          {formData.wilaya} - {formData.baladiya}{" "}
                          {formData.addressDetail && `(${formData.addressDetail})`}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Payment Info Card */}
                  <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200/80 mb-8">
                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200">
                      <h3 className="font-black text-slate-800 text-sm flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-emerald-600" />
                        طريقة الدفع
                      </h3>
                      <button
                        onClick={() => setStep(2)}
                        className="text-xs font-bold text-emerald-700 hover:underline"
                      >
                        تعديل
                      </button>
                    </div>

                    <p className="text-xs text-slate-900 font-bold">
                      {paymentMethod === "COD"
                        ? "الدفع عند الاستلام نقداً (COD)"
                        : "البطاقة الذهبية / CIB"}
                    </p>
                  </div>

                  <div className="flex justify-between items-center">
                    <button
                      disabled={submitting}
                      onClick={() => setStep(2)}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-6 py-3 rounded-2xl font-bold transition active:scale-95 disabled:opacity-50"
                    >
                      الرجوع
                    </button>
                    <button
                      disabled={submitting}
                      onClick={handleSubmitOrder}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white px-9 py-4 rounded-2xl font-black text-base shadow-xl shadow-emerald-600/30 hover:shadow-2xl hover:shadow-emerald-600/40 transition-all duration-300 flex items-center gap-2 active:scale-95 disabled:opacity-50"
                    >
                      {submitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          <span>جاري تأكيد الطلب...</span>
                        </>
                      ) : (
                        <>
                          <span>تأكيد الطلب النهائي 🚀</span>
                        </>
                      )}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sticky Order Summary Sidebar */}
          <div className="w-full lg:w-[360px] shrink-0 sticky top-28">
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm relative overflow-hidden">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
                <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-emerald-600" />
                  ملخص الطلب
                </h2>
                <span className="text-xs font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                  {cart?.items?.reduce((acc: number, item: any) => acc + (item.quantity || 1), 0) || 0} منتجات
                </span>
              </div>

              {/* Items List */}
              <div className="space-y-3.5 max-h-[35vh] overflow-y-auto pr-1 mb-5">
                {cart?.items?.map((item: any, idx: number) => {
                  const product = item.product || {};
                  return (
                    <div key={idx} className="flex gap-3 text-xs items-center">
                      <div className="w-12 h-12 bg-slate-50 rounded-xl overflow-hidden shrink-0 border border-slate-200/70 p-1">
                        <img
                          src={formatImageUrl(product.images?.[0] || product.image)}
                          className="w-full h-full object-cover rounded-lg"
                          alt={product.name || "منتج"}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-slate-900 truncate">
                          {product.name || "منتج"}
                        </p>
                        <div className="flex justify-between items-center mt-1">
                          <span className="text-slate-500 text-[11px]">
                            الكمية: {item.quantity}
                          </span>
                          <span className="font-black text-emerald-700">
                            {((item.price || product.price || 0) * item.quantity).toLocaleString()} د.ج
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Price Breakdown */}
              <div className="border-t border-slate-100 pt-4 space-y-2.5 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>المجموع الفرعي للمنتجات</span>
                  <span className="text-slate-900 font-bold">
                    {(cart?.totalPrice ?? 0).toLocaleString()} د.ج
                  </span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>رسوم الشحن والتوصيل</span>
                  <span className="text-emerald-700 font-extrabold bg-emerald-50 px-2 py-0.5 rounded-md">
                    مجاناً 🎁
                  </span>
                </div>

                <div className="border-t border-slate-100 pt-3 flex justify-between items-center">
                  <span className="text-sm font-black text-slate-900">المجموع الكلي</span>
                  <span className="text-xl font-black text-emerald-700">
                    {(cart?.totalPrice ?? 0).toLocaleString()} د.ج
                  </span>
                </div>
              </div>
            </div>

            {/* Security Guarantee Box */}
            <div className="mt-4 p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <p className="text-xs font-semibold text-slate-600 leading-tight">
                ضمان المعاينة قبل الدفع، وحق الاسترجاع خلال 14 يوماً وفق الشروط القانونية.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

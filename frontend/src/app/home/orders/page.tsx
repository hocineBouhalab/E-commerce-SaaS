"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import orderService from "@/services/orderService";
import { IOrder } from "@/interfaces/IOrder";
import { motion } from "framer-motion";
import { Package, Clock, Truck, CheckCircle2, XCircle, ArrowRight, MapPin, Box } from "lucide-react";
import { useAuthStore } from "@/stores/useAuthStore";
import { useUserSocket } from "@/hooks/useSocket";
import { formatImageUrl } from "@/lib/imageHelper";

export default function CustomerOrdersPage() {
  const { user } = useAuthStore();
  const [orders, setOrders] = useState<IOrder[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await orderService.getUserOrders();
        setOrders(response);
      } catch (err: any) {
        setError(err.response?.data?.message || "فشل في جلب قائمة الطلبات");
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  // Real-time: update order status instantly when updated by vendor/admin
  useUserSocket(user?.id || user?._id, {
    onOrderStatusUpdated: (data: any) => {
      if (data?.order) {
        setOrders((prev) =>
          prev.map((o) =>
            o._id === data.order._id ? { ...o, status: data.order.status } : o
          )
        );
      }
    },
  });

  const getTimeline = (status: IOrder["status"]) => {
    const steps = [
      { id: "pending", name: "قيد الانتظار", icon: <Clock className="w-4 h-4" /> },
      { id: "processing", name: "قيد المعالجة", icon: <Box className="w-4 h-4" /> },
      { id: "shipped", name: "في الطريق", icon: <Truck className="w-4 h-4" /> },
      { id: "delivered", name: "تم التوصيل", icon: <CheckCircle2 className="w-4 h-4" /> },
    ];

    if (status === "cancelled") {
      return (
        <div className="flex items-center gap-2 text-rose-600 font-bold bg-rose-50 border border-rose-200 px-4 py-2 rounded-xl w-fit text-xs">
          <XCircle className="w-4 h-4" /> تم إلغاء هذا الطلب
        </div>
      );
    }

    const currentIndex = steps.findIndex((s) => s.id === status);

    return (
      <div className="relative flex justify-between w-full max-w-2xl mt-6 mb-8 mx-auto px-4">
        <div className="absolute top-1/2 left-4 right-4 h-1 bg-slate-200 -translate-y-1/2 z-0 rounded-full"></div>
        <div
          className="absolute top-1/2 right-4 h-1 bg-emerald-600 -translate-y-1/2 z-0 transition-all duration-500 rounded-full"
          style={{
            width: `${
              currentIndex === -1
                ? 0
                : (currentIndex / (steps.length - 1)) * 100
            }%`,
          }}
        ></div>

        {steps.map((step, idx) => {
          const isCompleted = currentIndex >= idx;
          const isCurrent = currentIndex === idx;

          return (
            <div key={step.id} className="relative z-10 flex flex-col items-center gap-2">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-colors ${
                  isCompleted
                    ? "bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-600/30 font-bold"
                    : "bg-white border-slate-300 text-slate-400"
                }`}
              >
                {step.icon}
              </div>
              <span
                className={`text-[11px] font-bold absolute -bottom-5 whitespace-nowrap ${
                  isCurrent
                    ? "text-emerald-700"
                    : isCompleted
                    ? "text-slate-700"
                    : "text-slate-400"
                }`}
              >
                {step.name}
              </span>
            </div>
          );
        })}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <Package className="w-10 h-10 text-emerald-600 animate-bounce" />
          <p className="text-sm font-bold text-slate-500">جاري تحميل طلباتك...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dir-rtl pt-24 pb-20 font-sans">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 pb-6 border-b border-slate-200">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-3">
              طلباتي{" "}
              <span className="bg-emerald-100 text-emerald-800 text-xs font-black px-3 py-1 rounded-full">
                {orders.length} طلبات
              </span>
            </h1>
            <p className="text-slate-500 mt-1 text-sm font-medium">
              تتبع مسار شحناتك واستعرض تفاصيل طلباتك السابقة وتفاصيل الدفع.
            </p>
          </div>
          <Link
            href="/home"
            className="flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-emerald-700 transition-colors group"
          >
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform rotate-180" />
            العودة للمتجر
          </Link>
        </div>

        {error && (
          <div className="mb-8 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-bold text-rose-700 text-center">
            {error}
          </div>
        )}

        {orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white border border-slate-200/80 rounded-3xl text-center px-4 shadow-sm">
            <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-6">
              <Package className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-2">لا توجد طلبات بعد!</h2>
            <p className="text-slate-500 mb-8 max-w-md text-sm">
              لم تقم بإجراء أي طلب حتى الآن. اكتشف العروض المميزة واطلب ما يناسبك الآن.
            </p>
            <Link
              href="/home"
              className="rounded-2xl bg-emerald-600 hover:bg-emerald-700 px-8 py-3.5 font-bold text-white shadow-lg shadow-emerald-600/25 hover:scale-105 transition-transform"
            >
              ابدأ التسوق الآن
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order, idx) => (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                key={order._id}
                className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden"
              >
                {/* Order Header */}
                <div className="bg-slate-50/70 border-b border-slate-100 p-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] text-slate-500 font-bold mb-0.5">رقم الطلب</p>
                    <p className="font-mono text-xs font-black text-slate-900">
                      #{order._id.slice(-8).toUpperCase()}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500 font-bold mb-0.5">تاريخ الطلب</p>
                    <p className="text-xs font-bold text-slate-800">
                      {new Date(order.createdAt).toLocaleDateString("ar-EG")}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500 font-bold mb-0.5">طريقة الدفع</p>
                    <span className="text-xs font-bold bg-white px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700">
                      {order.paymentMethod === "COD" ? "الدفع عند الاستلام" : "البطاقة الذهبية / CIB"}
                    </span>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500 font-bold mb-0.5">المجموع الكلي</p>
                    <p className="text-base font-black text-emerald-700">
                      {(order.totalAmount || 0).toLocaleString()} د.ج
                    </p>
                  </div>
                </div>

                {/* Timeline and Details */}
                <div className="p-6 md:p-8">
                  {getTimeline(order.status)}

                  <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-slate-100">
                    {/* Items List */}
                    <div>
                      <h3 className="text-xs font-black text-slate-900 mb-4 flex items-center gap-2">
                        <Package className="w-4 h-4 text-emerald-600" /> المنتجات ({order.items.length})
                      </h3>
                      <div className="space-y-3">
                        {order.items.map((item, itemIdx) => (
                          <div
                            key={item._id || itemIdx}
                            className="flex items-center gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200/60"
                          >
                            <div className="w-14 h-14 bg-white rounded-xl overflow-hidden shrink-0 border border-slate-200 relative p-0.5">
                              {item.product?.images?.[0] ? (
                                <Image
                                  src={formatImageUrl(item.product.images[0])}
                                  alt={item.product?.name || "منتج"}
                                  fill
                                  className="object-cover rounded-lg"
                                />
                              ) : (
                                <div className="flex h-full items-center justify-center text-[10px] text-slate-400 font-bold">
                                  صورة
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-bold text-xs text-slate-900 truncate">
                                {item.product?.name || "منتج"}
                              </p>
                              <div className="flex justify-between items-center mt-1 text-xs">
                                <span className="text-slate-500">الكمية: {item.quantity}</span>
                                <span className="font-black text-emerald-700">
                                  {((item.price || 0) * item.quantity).toLocaleString()} د.ج
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Shipping Address & Info */}
                    <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200/60 flex flex-col justify-between">
                      <div>
                        <h3 className="text-xs font-black text-slate-900 mb-3 flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-emerald-600" /> تفاصيل الشحن والتوصيل
                        </h3>
                        <div className="space-y-2 text-xs">
                          <p className="text-slate-600">
                            المستلم: <span className="font-bold text-slate-900">{order.shippingAddress?.fullName || user?.name}</span>
                          </p>
                          <p className="text-slate-600">
                            رقم الهاتف: <span className="font-bold text-slate-900" dir="ltr">{order.shippingAddress?.phone}</span>
                          </p>
                          <p className="text-slate-600">
                            المدينة: <span className="font-bold text-slate-900">{order.shippingAddress?.wilaya} - {order.shippingAddress?.baladiya}</span>
                          </p>
                          {order.shippingAddress?.addressDetail && (
                            <p className="text-slate-600">
                              العنوان التفصيلي: <span className="font-bold text-slate-900">{order.shippingAddress.addressDetail}</span>
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mt-5 pt-3 border-t border-slate-200/80 flex items-center justify-between text-[11px] text-slate-500 font-medium">
                        <span>التوصيل عبر مندوب المتجر المعتمد</span>
                        <span className="text-emerald-700 font-bold">توصيل سريع 🚚</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

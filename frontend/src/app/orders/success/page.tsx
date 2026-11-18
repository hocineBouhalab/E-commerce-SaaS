"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import orderService from "@/services/orderService";
import { CheckCircle2, Package, ShoppingBag, Loader2 } from "lucide-react";

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const orderId = searchParams.get("orderId");
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId) {
      router.push("/home");
      return;
    }

    const fetchOrder = async () => {
      try {
        const data = await orderService.getOrderById(orderId);
        setOrder(data);
      } catch {
        setError("تعذّر تحميل تفاصيل الطلب");
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 text-emerald-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-16 dir-rtl">
      <div className="max-w-lg w-full text-center space-y-8">
        {/* Success Icon */}
        <div className="relative mx-auto w-28 h-28">
          <div className="absolute inset-0 bg-emerald-500/20 rounded-full animate-ping" />
          <div className="relative w-28 h-28 bg-linear-to-br from-emerald-500 to-emerald-600 rounded-full flex items-center justify-center shadow-2xl shadow-emerald-500/30">
            <CheckCircle2 className="w-14 h-14 text-white" />
          </div>
        </div>

        {/* Title */}
        <div>
          <h1 className="text-3xl sm:text-4xl font-black text-foreground mb-3">
            تم تأكيد طلبك بنجاح! 🎉
          </h1>
          <p className="text-muted-foreground text-lg">
            شكراً لك على ثقتك. سنبدأ بتجهيز طلبك فوراً.
          </p>
        </div>

        {/* Order Info Card */}
        {order && (
          <div className="bg-card border border-border rounded-2xl p-6 text-right space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground font-medium">رقم الطلب</span>
              <span className="font-mono font-bold text-sm text-foreground bg-muted px-3 py-1 rounded-lg">
                #{order._id?.slice(-6).toUpperCase()}
              </span>
            </div>
            <div className="h-px bg-border" />
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground font-medium">عدد المنتجات</span>
              <span className="font-bold text-foreground">{order.items?.length || 0} منتجات</span>
            </div>
            <div className="h-px bg-border" />
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground font-medium">المبلغ الإجمالي</span>
              <span className="text-lg font-black text-emerald-600">
                {(order.totalAmount || 0).toLocaleString()} د.ج
              </span>
            </div>
            <div className="h-px bg-border" />
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground font-medium">الحالة</span>
              <span className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 rounded-full text-xs font-bold border border-amber-200">
                <Package className="w-3.5 h-3.5" /> قيد المعالجة
              </span>
            </div>
          </div>
        )}

        {error && (
          <p className="text-sm text-muted-foreground">{error}</p>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/profile/orders"
            className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3.5 rounded-xl font-bold transition-all shadow-lg shadow-emerald-600/20 hover:scale-105"
          >
            <Package className="w-5 h-5" />
            تتبع طلبي
          </Link>
          <Link
            href="/home"
            className="inline-flex items-center justify-center gap-2 bg-muted hover:bg-muted/80 text-foreground px-8 py-3.5 rounded-xl font-bold transition-all"
          >
            <ShoppingBag className="w-5 h-5" />
            متابعة التسوق
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-background">
          <Loader2 className="w-10 h-10 text-emerald-600 animate-spin" />
        </div>
      }
    >
      <OrderSuccessContent />
    </Suspense>
  );
}

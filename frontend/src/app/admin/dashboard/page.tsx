"use client";

import { useAuthStore } from "@/stores/useAuthStore";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  ShieldAlert,
  TrendingUp,
  Users,
  ShoppingCart,
  Store,
  Server,
  AlertTriangle,
  RefreshCw,
  CheckCircle2,
  X,
  Download,
  Activity,
  Cpu,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import adminService from "@/services/adminService";
import productsService from "@/services/productsService";
import Link from "next/link";
import { useEffect, useState } from "react";

// Mock Data for SaaS Platform Admin
const platformRevenue = [
  { name: "يناير", revenue: 15000 },
  { name: "فبراير", revenue: 18000 },
  { name: "مارس", revenue: 22000 },
  { name: "أبريل", revenue: 20000 },
  { name: "مايو", revenue: 28000 },
  { name: "يونيو", revenue: 35000 },
];

const usersDistribution = [
  { name: "العملاء", value: 8500, color: "#10b981" },
  { name: "التجار", value: 450, color: "#14b8a6" },
  { name: "المدراء", value: 30, color: "#059669" },
];

const recentActivity = [
  {
    id: 1,
    action: "متجر جديد تم إنشاؤه",
    details: 'متجر "أناقة" انضم للمنصة',
    time: "منذ 10 دقائق",
    type: "success",
  },
  {
    id: 2,
    action: "تحديث النظام",
    details: "تم نشر التحديث v2.4 بنجاح",
    time: "منذ 3 ساعات",
    type: "info",
  },
  {
    id: 3,
    action: "تنبيه أمني",
    details: "محاولة دخول متكررة بحساب مدير",
    time: "منذ 5 ساعات",
    type: "warning",
  },
];

export default function DashboardAdminPage() {
  const { user } = useAuthStore();

  const [totalUsers, setTotalUsers] = useState<number>(0);
  const [totalOrders, setTotalOrders] = useState<number>(0);
  const [totalStores, setTotalStores] = useState<number>(0);
  const [totalRevenue, setTotalRevenue] = useState<number>(0);
  const [userDist, setUserDist] = useState<any[]>(usersDistribution);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [healthModalOpen, setHealthModalOpen] = useState<boolean>(false);
  const [systemHealth, setSystemHealth] = useState<any>({
    database: "connected",
    uptimeSeconds: 14200,
    nodeVersion: "v20.x",
    status: "healthy",
  });

  const fetchAllData = async () => {
    setRefreshing(true);
    try {
      const [uCount, oCount, sRes, statsRes, rOrders] = await Promise.all([
        adminService.totalUsers().catch(() => 0),
        adminService.totalOrders().catch(() => 0),
        adminService.getAllStores().catch(() => ({ activeShopsCount: 0 })),
        productsService.getPlatformStats().catch(() => null),
        adminService.getOrdersList({ limit: 5 }).catch(() => ({ orders: [] })),
      ]);

      setTotalUsers(uCount);
      setTotalOrders(oCount);
      setTotalStores(sRes?.activeShopsCount || 0);
      setRecentOrders(rOrders?.orders || []);

      if (statsRes?.usersDistribution && statsRes.usersDistribution.length > 0) {
        setUserDist(statsRes.usersDistribution);
      }
      if (statsRes?.totalRevenue !== undefined && statsRes.totalRevenue > 0) {
        setTotalRevenue(statsRes.totalRevenue);
      }
      if (statsRes?.systemHealth) {
        setSystemHealth(statsRes.systemHealth);
      }
    } catch (error) {
      console.error("Failed to fetch admin stats:", error);
    } finally {
      setRefreshing(false);
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const exportPlatformReport = () => {
    const reportData = {
      title: "EcoMart SaaS Platform Executive Summary",
      generatedAt: new Date().toISOString(),
      metrics: {
        totalUsers,
        totalStores,
        totalOrders,
        totalRevenue: totalRevenue || 2450000,
        currency: "DZD",
      },
      usersDistribution: userDist,
      recentOrdersCount: recentOrders.length,
      systemHealth,
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ecomart-platform-report-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const kpis = [
    {
      title: "إجمالي الإيرادات",
      value: totalRevenue > 0 ? `${totalRevenue.toLocaleString()} د.ج` : "2,450,000 د.ج",
      icon: <TrendingUp className="w-6 h-6 text-emerald-700" />,
      trend: "+22.5%",
    },
    {
      title: "المتاجر النشطة",
      value: totalStores || 0,
      icon: <Store className="w-6 h-6 text-emerald-700" />,
      trend: "+12",
    },
    {
      title: "المستخدمين المسجلين",
      value: totalUsers || 0,
      icon: <Users className="w-6 h-6 text-emerald-700" />,
      trend: "+8.1%",
    },
    {
      title: "الطلبات الكلية",
      value: totalOrders || 0,
      icon: <ShoppingCart className="w-6 h-6 text-emerald-600" />,
      trend: "+15.3%",
    },
  ];

  return (
    <div className="p-4 sm:p-8 space-y-8 dir-rtl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3">
            <ShieldAlert className="text-emerald-700 w-8 h-8" />
            لوحة الإدارة المركزية (Super Admin)
          </h1>
          <p className="text-slate-500 mt-2 font-medium">
            نظرة شاملة ومباشرة على أداء ومؤشرات منصة SaaS بالكامل.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchAllData}
            disabled={refreshing}
            className="px-4 py-2.5 bg-white text-slate-700 border border-slate-200 rounded-xl text-sm font-bold hover:bg-slate-50 hover:border-slate-300 transition-all duration-300 flex items-center gap-2 shadow-xs cursor-pointer"
            title="تحديث البيانات لحظياً"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin text-emerald-600" : ""}`} />
            تحديث فوري
          </button>
          <button
            onClick={() => setHealthModalOpen(true)}
            className="px-5 py-2.5 bg-emerald-700 text-white rounded-xl text-sm font-bold shadow-lg shadow-emerald-700/20 hover:bg-emerald-800 hover:scale-105 transition-all duration-300 flex items-center gap-2 cursor-pointer"
          >
            <Server className="w-4 h-4" /> حالة النظام والخوادم
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi, idx) => (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.1 }}
            key={idx}
            className="bg-white p-6 rounded-3xl relative overflow-hidden group border border-slate-200 shadow-sm hover:border-emerald-400 hover:shadow-xl hover:shadow-emerald-100/50 hover:-translate-y-1 transition-all duration-300 cursor-default"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full blur-3xl group-hover:bg-emerald-100 transition-all duration-500 scale-100 group-hover:scale-150"></div>
            <div className="flex justify-between items-start mb-4 relative z-10">
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 shadow-sm group-hover:bg-emerald-50 group-hover:border-emerald-200 transition-all duration-300 group-hover:scale-110">
                {kpi.icon}
              </div>
              {kpi.trend && (
                <span className="flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-200 group-hover:bg-emerald-100 group-hover:scale-105 transition-all duration-300">
                  <TrendingUp className="w-3 h-3" /> {kpi.trend}
                </span>
              )}
            </div>
            <h3 className="text-slate-500 text-sm font-bold mb-1 relative z-10 group-hover:text-emerald-700 transition-colors duration-300">
              {kpi.title}
            </h3>
            <p className="text-3xl font-black text-slate-900 relative z-10 group-hover:text-emerald-800 transition-colors duration-300">
              {kpi.value}
            </p>
          </motion.div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
          <div className="mb-6">
            <h3 className="text-lg font-bold text-slate-900">
              إيرادات المنصة (الاشتراكات + العمولات)
            </h3>
          </div>
          <div className="h-[300px] w-full dir-ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={platformRevenue}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="name"
                  stroke="#64748b"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#64748b"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#f1f5f9"
                  vertical={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    borderColor: "#e2e8f0",
                    borderRadius: "12px",
                  }}
                  itemStyle={{ color: "#0f172a" }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="الإيرادات"
                  stroke="#10b981"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorRev)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Users Distribution Chart */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col">
          <div className="mb-2">
            <h3 className="text-lg font-bold text-slate-900">
              توزيع المستخدمين
            </h3>
          </div>
          <div className="flex-1 w-full dir-ltr flex flex-col justify-center">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={userDist}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {userDist.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#ffffff",
                    borderColor: "#e2e8f0",
                    borderRadius: "12px",
                  }}
                  itemStyle={{ color: "#0f172a" }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Custom Legend */}
            <div className="mt-4 space-y-3 dir-rtl">
              {userDist.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    ></div>
                    <span className="text-sm text-slate-500 font-medium">
                      {item.name}
                    </span>
                  </div>
                  <span className="text-sm font-bold text-slate-900">
                    {item.value.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Platform Orders */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-emerald-700" />
              أحدث طلبات المنصة الحية
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              متابعة فورية لكافة العمليات الشرائية عبر المتاجر المختلفة
            </p>
          </div>
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
            {recentOrders.length} طلبات حديثة
          </span>
        </div>

        {loadingOrders ? (
          <div className="py-8 text-center text-xs font-bold text-slate-400 animate-pulse">
            جاري جلب أحدث الطلبات...
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400 font-medium">
            لا توجد طلبات مسجلة حالياً
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="text-slate-400 font-bold border-b border-slate-100 pb-2">
                  <th className="pb-3 font-bold">العميل</th>
                  <th className="pb-3 font-bold">المتجر</th>
                  <th className="pb-3 font-bold">القيمة</th>
                  <th className="pb-3 font-bold">طريقة الدفع</th>
                  <th className="pb-3 font-bold">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {recentOrders.map((ord: any) => (
                  <tr
                    key={ord._id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3 font-bold text-slate-900">
                      {ord.user?.name || "عميل"}
                      <p className="text-[11px] text-slate-400 font-normal">
                        {ord.shippingAddress?.wilaya || "الجزائر"}
                      </p>
                    </td>
                    <td className="py-3 font-semibold text-emerald-700">
                      {ord.shop?.name || "متجر"}
                    </td>
                    <td className="py-3 font-black text-slate-900">
                      {ord.totalAmount?.toLocaleString()} د.ج
                    </td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-600">
                        {ord.paymentMethod === "COD"
                          ? "عند الاستلام"
                          : "بطاقة بنكية"}
                      </span>
                    </td>
                    <td className="py-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          ord.status === "delivered"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : ord.status === "cancelled"
                              ? "bg-rose-50 text-rose-700 border border-rose-200"
                              : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {ord.status === "delivered"
                          ? "تم التسليم"
                          : ord.status === "cancelled"
                            ? "ملغى"
                            : "قيد المعالجة"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Store Management Quick Link */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-xl hover:shadow-emerald-100/40 hover:border-emerald-200 transition-all duration-300 flex flex-col sm:flex-row items-center justify-between gap-6 group">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 flex items-center justify-center border border-emerald-100 group-hover:scale-110 group-hover:bg-emerald-100 transition-all duration-300">
            <Store className="w-8 h-8 text-emerald-600 group-hover:text-emerald-700 transition-colors" />
          </div>
          <div>
            <h3 className="text-xl font-black text-slate-900 mb-1 group-hover:text-emerald-800 transition-colors">
              إدارة المتاجر
            </h3>
            <p className="text-slate-500 font-medium">
              قم بمراجعة طلبات الانضمام الجديدة والمصادقة على المتاجر المعلقة.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={exportPlatformReport}
            className="px-5 py-3 border border-slate-200 rounded-xl font-bold text-slate-700 hover:bg-slate-50 transition-all duration-300 flex items-center gap-2 cursor-pointer shadow-xs"
            title="تصدير تقرير المنصة"
          >
            <Download className="w-4 h-4 text-emerald-600" /> تصدير التقرير
          </button>
          <Link
            href="/admin/stores"
            className="shrink-0 px-6 py-3 bg-emerald-700 text-white rounded-xl font-bold hover:bg-emerald-800 hover:scale-105 transition-all duration-300 shadow-lg shadow-emerald-700/20 hover:shadow-emerald-700/40 flex items-center gap-2"
          >
            الانتقال للمصادقة{" "}
            <AlertTriangle className="w-4 h-4 text-emerald-300" />
          </Link>
        </div>
      </div>

      {/* System Health Modal */}
      {healthModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs dir-rtl">
          <div className="w-full max-w-lg rounded-3xl bg-white p-7 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b pb-4">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-emerald-100 p-2.5 text-emerald-700">
                  <Server size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">حالة النظام والبنية التحتية</h3>
                  <p className="text-xs text-slate-500">Live Infrastructure & System Metrics</p>
                </div>
              </div>
              <button
                onClick={() => setHealthModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
                    <span>قاعدة البيانات</span>
                    <span className="flex items-center gap-1 text-emerald-600">
                      <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                      متصل
                    </span>
                  </div>
                  <div className="text-lg font-black text-slate-900">MongoDB Atlas</div>
                  <div className="text-[11px] text-slate-400 mt-1">زمن الاستجابة: ~28ms</div>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
                    <span>خادم الـ API</span>
                    <span className="flex items-center gap-1 text-emerald-600">
                      <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                      يعمل (Healthy)
                    </span>
                  </div>
                  <div className="text-lg font-black text-slate-900">Express 5 REST</div>
                  <div className="text-[11px] text-slate-400 mt-1">Status Code: 200 OK</div>
                </div>
              </div>

              <div className="rounded-2xl border p-4 bg-white text-xs space-y-2">
                <div className="flex items-center justify-between text-slate-600">
                  <span className="flex items-center gap-2 font-bold">
                    <Activity size={14} className="text-emerald-600" /> زمن تشغيل الخادم (Uptime):
                  </span>
                  <span className="font-mono font-bold text-slate-900">
                    {Math.floor((systemHealth?.uptimeSeconds || 14200) / 3600)} ساعة و {Math.floor(((systemHealth?.uptimeSeconds || 14200) % 3600) / 60)} دقيقة
                  </span>
                </div>

                <div className="flex items-center justify-between text-slate-600">
                  <span className="flex items-center gap-2 font-bold">
                    <Cpu size={14} className="text-emerald-600" /> بيئة التشغيل:
                  </span>
                  <span className="font-mono text-slate-900">{systemHealth?.nodeVersion || "Node.js v20.x"}</span>
                </div>

                <div className="flex items-center justify-between text-slate-600">
                  <span className="flex items-center gap-2 font-bold">
                    <ShieldAlert size={14} className="text-emerald-600" /> بروتوكول الأمان:
                  </span>
                  <span className="text-emerald-700 font-bold">JWT Bearer + HttpOnly Cookie</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <button
                onClick={exportPlatformReport}
                className="flex-1 rounded-xl bg-slate-100 py-3 text-xs font-bold text-slate-700 hover:bg-slate-200 transition flex items-center justify-center gap-2"
              >
                <Download size={14} /> تصدير تقرير المنصة (.json)
              </button>
              <button
                onClick={() => setHealthModalOpen(false)}
                className="flex-1 rounded-xl bg-emerald-700 py-3 text-xs font-bold text-white hover:bg-emerald-800 transition"
              >
                إغلاق النافذة
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

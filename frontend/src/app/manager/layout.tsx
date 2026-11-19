"use client";

import ProtectedRoute from "@/components/protectedRoute";
import Sidebar from "@/components/dashboard/Sidebar";
import { UserRole } from "@/interfaces/IUserStore";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute allowedRoles={[UserRole.MANAGER]}>
      <div className="flex h-screen overflow-hidden bg-slate-50 text-slate-900">
        <Sidebar />
        <main className="flex-1 h-screen overflow-y-auto p-4 sm:p-8">{children}</main>
      </div>
    </ProtectedRoute>
  );
}

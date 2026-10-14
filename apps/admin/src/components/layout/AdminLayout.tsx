"use client";

import { useState, type ReactNode } from "react";

import { useLogoutMutation } from "../../features/auth/api/authApi";
import { useAdminAuth } from "../../features/auth/AdminAuthProvider";

import AdminSidebar from "./AdminSidebar";
import AdminTopbar from "./AdminTopbar";

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const { admin } = useAdminAuth();

  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    setLogoutError("");

    try {
      const response = await logout().unwrap();

      if (!response.success) {
        throw new Error("Unable to log out. Please try again.");
      }

      window.location.assign("/login");
    } catch (error: unknown) {
      setLogoutError(
        error instanceof Error
          ? error.message
          : "Unable to log out. Please try again.",
      );
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <AdminSidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="min-h-screen lg:pl-72">
        <AdminTopbar
          adminEmail={admin.email}
          isLoggingOut={isLoggingOut}
          onLogout={handleLogout}
          onOpenMobile={() => setMobileOpen(true)}
        />

        <main className="min-w-0 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {logoutError && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {logoutError}
            </div>
          )}

          {children}
        </main>
      </div>
    </div>
  );
}

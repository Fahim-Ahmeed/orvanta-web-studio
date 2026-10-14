"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import { useGetMeQuery } from "./api/authApi";
import type { Admin } from "./types/auth.types";

interface AdminAuthContextValue {
  admin: Admin;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();

  const { data, isLoading, isError } = useGetMeQuery();

  const admin = data?.success && data.admin?.id ? data.admin : null;

  const isVerifying = isLoading;
  const shouldRedirect = !isVerifying && (isError || !admin);

  useEffect(() => {
    if (shouldRedirect) {
      router.replace("/login");
    }
  }, [shouldRedirect, router]);

  if (isVerifying) {
    return (
      <main className="flex min-h-screen items-center justify-center px-4">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />

          <p className="mt-4 text-sm text-slate-600">
            Verifying your session...
          </p>
        </div>
      </main>
    );
  }

  if (!admin || shouldRedirect) {
    return null;
  }

  return (
    <AdminAuthContext.Provider value={{ admin }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);

  if (!context) {
    throw new Error("useAdminAuth must be used inside AdminAuthProvider.");
  }

  return context;
}

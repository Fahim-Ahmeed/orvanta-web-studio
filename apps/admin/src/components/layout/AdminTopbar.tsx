"use client";

import { usePathname } from "next/navigation";

import { adminNavigation } from "./admin-navigation";

interface AdminTopbarProps {
  adminEmail: string;
  isLoggingOut: boolean;
  onLogout: () => void;
  onOpenMobile: () => void;
}

export default function AdminTopbar({
  adminEmail,
  isLoggingOut,
  onLogout,
  onOpenMobile,
}: AdminTopbarProps) {
  const pathname = usePathname();

  const currentPage = adminNavigation
    .flatMap((group) => group.items)
    .find(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
    );

  const pageTitle = currentPage?.label ?? "Dashboard";

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="flex min-h-20 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobile}
            aria-label="Open navigation menu"
            aria-controls="admin-sidebar"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-50 lg:hidden"
          >
            <svg
              aria-hidden="true"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold text-slate-900">
              {pageTitle}
            </h1>

            <p className="hidden truncate text-xs text-slate-500 sm:block">
              Orvanta Administration
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <div className="hidden max-w-56 text-right md:block">
            <p className="text-xs text-slate-500">Signed in as</p>

            <p
              title={adminEmail}
              className="truncate text-sm font-medium text-slate-700"
            >
              {adminEmail}
            </p>
          </div>

          <button
            type="button"
            onClick={onLogout}
            disabled={isLoggingOut}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 sm:px-4"
          >
            {isLoggingOut ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </div>
    </header>
  );
}

"use client";

import Link from "next/link";

import LoginBrandPanel from "./LoginBrandPanel";
import LoginForm from "./LoginForm";

export default function LoginPageContent() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl md:grid-cols-2">
        <LoginBrandPanel />

        <div>
          <div className="px-6 pt-6 sm:px-10 md:hidden">
            <Link
              href="/login"
              className="text-2xl font-bold tracking-tight text-slate-900"
            >
              Orvanta<span className="text-indigo-600">.</span>
            </Link>
          </div>

          <LoginForm />
        </div>
      </div>
    </main>
  );
}

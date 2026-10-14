"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import FormField from "../../../components/form/FormField";
import { useLoginMutation } from "../api/authApi";

export default function LoginForm() {
  const router = useRouter();
  const [login, { isLoading }] = useLoginMutation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      const response = await login({
        email: normalizedEmail,
        password,
      }).unwrap();

      if (!response.success || !response.admin?.id) {
        throw new Error("Unable to sign in. Please try again.");
      }

      router.replace("/dashboard");
      router.refresh();
    } catch (err: unknown) {
      let message = "Something went wrong. Please try again.";

      if (
        typeof err === "object" &&
        err !== null &&
        "data" in err &&
        typeof err.data === "object" &&
        err.data !== null &&
        "message" in err.data &&
        typeof err.data.message === "string"
      ) {
        message = err.data.message;
      } else if (err instanceof Error) {
        message = err.message;
      }

      setError(message);
    }
  }

  return (
    <section className="flex items-center justify-center p-6 sm:p-10">
      <div className="w-full max-w-md">
        <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
          Admin access
        </p>

        <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
          Welcome back
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Enter your credentials to access the admin dashboard.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <FormField
            id="email"
            name="email"
            label="Email address"
            type="email"
            autoComplete="username"
            placeholder="admin@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            disabled={isLoading}
          />

          <FormField
            id="password"
            name="password"
            label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            disabled={isLoading}
          />

          {error && (
            <div
              role="alert"
              aria-live="polite"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="flex w-full items-center justify-center rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs leading-5 text-slate-500">
          Authorized administrators only. Public registration is disabled.
        </p>
      </div>
    </section>
  );
}

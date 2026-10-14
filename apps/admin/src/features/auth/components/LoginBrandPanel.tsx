import Link from "next/link";

export default function LoginBrandPanel() {
  return (
    <section className="hidden flex-col justify-between bg-indigo-700 p-10 text-white md:flex">
      <div>
        <Link href="/login" className="text-2xl font-bold tracking-tight">
          Orvanta<span className="text-indigo-200">.</span>
        </Link>

        <p className="mt-2 text-sm text-indigo-100">Administration workspace</p>
      </div>

      <div className="max-w-sm">
        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-2xl">
          ↗
        </div>

        <h1 className="text-3xl font-semibold leading-tight">
          Manage your business from one place.
        </h1>

        <p className="mt-4 text-sm leading-6 text-indigo-100">
          Sign in to access your projects, manage your services, and keep your
          business operations organized.
        </p>
      </div>

      <p className="text-xs text-indigo-200">© Orvanta. All rights reserved.</p>
    </section>
  );
}

interface DashboardOverviewProps {
  adminEmail: string;
  error: string;
}

export default function DashboardOverview({
  adminEmail,
  error,
}: DashboardOverviewProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <p className="text-sm font-semibold text-indigo-600">
        Dashboard overview
      </p>

      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
        Welcome back
      </h1>

      <p className="mt-3 text-sm leading-6 text-slate-600">
        Your admin session has been verified successfully.
      </p>

      <div className="mt-6 rounded-xl bg-slate-50 p-4">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
          Signed in as
        </p>

        <p className="mt-2 break-all font-medium text-slate-900">
          {adminEmail}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}
    </section>
  );
}

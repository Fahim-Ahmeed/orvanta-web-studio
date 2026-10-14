"use client";

interface ProjectsFeedbackProps {
  successMessage: string;
  errorMessage: string;
}

export default function ProjectsFeedback({
  successMessage,
  errorMessage,
}: ProjectsFeedbackProps) {
  return (
    <>
      {successMessage && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
        >
          {successMessage}
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {errorMessage}
        </div>
      )}
    </>
  );
}

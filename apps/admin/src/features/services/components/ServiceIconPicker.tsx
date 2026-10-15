"use client";

const iconOptions = [
  { value: "code", emoji: "💻", label: "Web Development" },
  { value: "palette", emoji: "🎨", label: "UI/UX Design" },
  { value: "search", emoji: "🔍", label: "SEO" },
  { value: "megaphone", emoji: "📣", label: "Marketing" },
  { value: "cloud", emoji: "☁️", label: "Cloud" },
  { value: "shield-check", emoji: "🛡️", label: "Security" },
  { value: "smartphone", emoji: "📱", label: "Mobile Apps" },
  { value: "database", emoji: "🗄️", label: "Database" },
  { value: "shopping-cart", emoji: "🛒", label: "E-commerce" },
] as const;

interface ServiceIconPickerProps {
  value: string;
  onChange: (value: string) => void;
}

export default function ServiceIconPicker({
  value,
  onChange,
}: ServiceIconPickerProps) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-slate-700">
        Choose Service Icon
      </legend>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {iconOptions.map((option) => {
          const selected = value === option.value;

          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(option.value)}
              className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${
                selected
                  ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-100"
                  : "border-slate-200 hover:border-slate-400"
              }`}
            >
              <span aria-hidden="true" className="text-2xl">
                {option.emoji}
              </span>

              <span className="text-sm font-medium text-slate-800">
                {option.label}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="text-xs text-slate-500">
          {value
            ? `Selected icon: ${value}`
            : "No icon selected. This field is optional."}
        </p>

        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="text-xs font-medium text-red-600 hover:text-red-700"
          >
            Clear icon
          </button>
        )}
      </div>
    </fieldset>
  );
}

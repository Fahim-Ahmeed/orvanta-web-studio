import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

type NativeFieldProps =
  | (InputHTMLAttributes<HTMLInputElement> & {
      as?: "input";
    })
  | (TextareaHTMLAttributes<HTMLTextAreaElement> & {
      as: "textarea";
    })
  | (SelectHTMLAttributes<HTMLSelectElement> & {
      as: "select";
    });

type FormFieldProps = NativeFieldProps & {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children?: ReactNode;
};

const fieldClass =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 disabled:cursor-not-allowed disabled:opacity-60";

const labelClass = "mb-2 block text-sm font-medium text-slate-700";

export default function FormField(props: FormFieldProps) {
  const { id, label, hint, error, children } = props;

  const describedBy = [
    hint ? `${id}-hint` : undefined,
    error ? `${id}-error` : undefined,
  ]
    .filter(Boolean)
    .join(" ");

  const commonAttributes = {
    id,
    "aria-invalid": Boolean(error),
    "aria-describedby": describedBy || undefined,
    className: fieldClass,
  };

  let field: ReactNode;

  if (props.as === "textarea") {
    const { as, ...attributes } = props;

    field = (
      <textarea {...attributes} {...commonAttributes}>
        {children}
      </textarea>
    );
  } else if (props.as === "select") {
    const { as, ...attributes } = props;

    field = (
      <select {...attributes} {...commonAttributes}>
        {children}
      </select>
    );
  } else {
    const { as, ...attributes } = props;

    field = <input {...attributes} {...commonAttributes} />;
  }

  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>

      {field}

      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-slate-500">
          {hint}
        </p>
      )}

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1 text-sm text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}

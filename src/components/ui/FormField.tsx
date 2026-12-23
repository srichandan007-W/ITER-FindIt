import { ReactNode } from 'react';

interface FormFieldProps {
  label: string;
  htmlFor: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}

export function FormField({
  label,
  htmlFor,
  required,
  hint,
  error,
  children,
}: FormFieldProps) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={htmlFor}
        className="block text-sm font-medium text-[#17212B]"
      >
        {label}
        {required && (
          <span className="ml-0.5 text-[#C84A42]" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p className="text-xs text-[#66717D]">{hint}</p>
      )}
      {error && (
        <p role="alert" className="text-xs font-medium text-[#C84A42]">
          {error}
        </p>
      )}
    </div>
  );
}

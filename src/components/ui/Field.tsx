import { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

const controlClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 disabled:bg-slate-50 disabled:text-slate-400";

interface FieldWrapperProps {
  label: string;
  htmlFor?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}

export function FieldWrapper({ label, htmlFor, error, required, children }: FieldWrapperProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-slate-700">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export function InputField({ label, error, id, required, className = "", ...props }: InputFieldProps) {
  return (
    <FieldWrapper label={label} htmlFor={id} error={error} required={required}>
      <input id={id} className={`${controlClass} ${className}`} {...props} />
    </FieldWrapper>
  );
}

interface TextareaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
}

export function TextareaField({ label, error, id, required, className = "", ...props }: TextareaFieldProps) {
  return (
    <FieldWrapper label={label} htmlFor={id} error={error} required={required}>
      <textarea id={id} className={`${controlClass} ${className}`} {...props} />
    </FieldWrapper>
  );
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
}

export function SelectField({ label, error, id, required, className = "", children, ...props }: SelectFieldProps) {
  return (
    <FieldWrapper label={label} htmlFor={id} error={error} required={required}>
      <select id={id} className={`${controlClass} ${className}`} {...props}>
        {children}
      </select>
    </FieldWrapper>
  );
}

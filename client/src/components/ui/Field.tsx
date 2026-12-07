import { ReactNode } from 'react';
import { cn } from '../../utils/cn';

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}

export const fieldControlClasses = (hasError: boolean) =>
  cn(
    'block w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-navy-900 shadow-sm transition-colors placeholder:text-navy-400 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-navy-50 disabled:text-navy-500 motion-reduce:transition-none',
    hasError
      ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
      : 'border-navy-200 focus:border-indigo-500 focus:ring-indigo-200',
  );

/** Label + control + hint/error wrapper shared by every form control. */
export function Field({ id, label, error, hint, required, className, children }: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-navy-800">
        {label}
        {required && (
          <span className="ml-0.5 text-red-600" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-navy-500">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export function describedBy(id: string, error?: string, hint?: string): string | undefined {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

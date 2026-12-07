import { SelectHTMLAttributes, forwardRef, useId } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../utils/cn';
import { Field, describedBy, fieldControlClasses } from './Field';

interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'> {
  label: string;
  error?: string;
  hint?: string;
  /** Visually hides the label while keeping it available to screen readers. */
  hideLabel?: boolean;
  containerClassName?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, error, hint, hideLabel, containerClassName, className, required, children, ...rest },
  ref,
) {
  const id = useId();
  const control = (
    <div className="relative">
      <select
        ref={ref}
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className={cn(fieldControlClasses(Boolean(error)), 'appearance-none pr-9', className)}
        {...rest}
      >
        {children}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400"
        aria-hidden="true"
      />
    </div>
  );

  if (hideLabel) {
    return (
      <div className={containerClassName}>
        <label htmlFor={id} className="sr-only">
          {label}
        </label>
        {control}
        {error && (
          <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-medium text-red-600">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <Field id={id} label={label} error={error} hint={hint} required={required} className={containerClassName}>
      {control}
    </Field>
  );
});

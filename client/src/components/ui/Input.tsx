import { InputHTMLAttributes, ReactNode, forwardRef, useId } from 'react';
import { cn } from '../../utils/cn';
import { Field, describedBy, fieldControlClasses } from './Field';

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
  rightElement?: ReactNode;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, leftIcon, rightElement, containerClassName, className, required, ...rest },
  ref,
) {
  const id = useId();
  return (
    <Field id={id} label={label} error={error} hint={hint} required={required} className={containerClassName}>
      <div className="relative">
        {leftIcon && (
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-navy-400">{leftIcon}</span>
        )}
        <input
          ref={ref}
          id={id}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, error, hint)}
          className={cn(fieldControlClasses(Boolean(error)), leftIcon && 'pl-10', rightElement && 'pr-11', className)}
          {...rest}
        />
        {rightElement && <div className="absolute inset-y-0 right-1.5 flex items-center">{rightElement}</div>}
      </div>
    </Field>
  );
});

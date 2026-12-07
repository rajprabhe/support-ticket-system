import { ReactNode, TextareaHTMLAttributes, forwardRef, useId } from 'react';
import { cn } from '../../utils/cn';
import { Field, describedBy, fieldControlClasses } from './Field';

interface TextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {
  label: string;
  error?: string;
  hint?: string;
  footer?: ReactNode;
  containerClassName?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, hint, footer, containerClassName, className, required, ...rest },
  ref,
) {
  const id = useId();
  return (
    <Field id={id} label={label} error={error} hint={hint} required={required} className={containerClassName}>
      <textarea
        ref={ref}
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className={cn(fieldControlClasses(Boolean(error)), 'resize-y', className)}
        {...rest}
      />
      {footer}
    </Field>
  );
});

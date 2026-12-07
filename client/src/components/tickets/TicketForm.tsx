import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { getErrorMessage, getFieldErrors } from '../../api/errors';
import { DESCRIPTION_MAX, TITLE_MAX, TicketFormValues, ticketSchema } from '../../schemas/ticket';
import { TICKET_PRIORITIES } from '../../types';
import { Alert } from '../ui/Alert';
import { Button, buttonClasses } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Textarea } from '../ui/Textarea';

interface TicketFormProps {
  defaultValues: TicketFormValues;
  submitLabel: string;
  onSubmit: (values: TicketFormValues) => Promise<void>;
  cancelTo: string;
}

const FIELD_NAMES: ReadonlyArray<keyof TicketFormValues> = ['title', 'description', 'priority'];

/** Shared by Create and Edit. Keeps the user's input when the request fails. */
export function TicketForm({ defaultValues, submitLabel, onSubmit, cancelTo }: TicketFormProps) {
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<TicketFormValues>({ resolver: zodResolver(ticketSchema), defaultValues, mode: 'onTouched' });

  const titleLength = watch('title')?.length ?? 0;
  const descriptionLength = watch('description')?.length ?? 0;

  const submit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await onSubmit(values);
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      let matched = false;
      for (const name of FIELD_NAMES) {
        const message = fieldErrors[String(name)];
        if (message) {
          setError(name, { type: 'server', message });
          matched = true;
        }
      }
      setFormError(matched ? 'Please fix the highlighted fields.' : getErrorMessage(error));
    }
  });

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {formError && <Alert tone="error">{formError}</Alert>}

      <Input
        label="Title"
        required
        maxLength={TITLE_MAX + 40}
        placeholder="Briefly summarise the problem"
        error={errors.title?.message}
        hint="A short, specific summary helps us route your ticket."
        {...register('title')}
      />
      <p className="-mt-3 text-right text-xs tabular text-navy-500" aria-hidden="true">
        {titleLength}/{TITLE_MAX}
      </p>

      <Textarea
        label="Description"
        required
        rows={7}
        placeholder="What happened? What did you expect? Include steps to reproduce if you can."
        error={errors.description?.message}
        {...register('description')}
        footer={
          <p className="mt-1 text-right text-xs tabular text-navy-500" aria-hidden="true">
            {descriptionLength}/{DESCRIPTION_MAX}
          </p>
        }
      />

      <Select label="Priority" required error={errors.priority?.message} {...register('priority')}>
        {TICKET_PRIORITIES.map((priority) => (
          <option key={priority} value={priority}>
            {priority}
          </option>
        ))}
      </Select>

      <div className="flex flex-col-reverse gap-2 border-t border-navy-100 pt-5 sm:flex-row sm:justify-end">
        <Link to={cancelTo} className={buttonClasses('secondary', 'md')}>
          Cancel
        </Link>
        <Button type="submit" isLoading={isSubmitting}>
          {isSubmitting ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </form>
  );
}

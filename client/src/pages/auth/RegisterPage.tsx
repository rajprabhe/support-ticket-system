import { zodResolver } from '@hookform/resolvers/zod';
import { Mail, User } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { registerRequest } from '../../api/auth.api';
import { getErrorMessage, getFieldErrors } from '../../api/errors';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { PasswordInput } from '../../components/ui/PasswordInput';
import { PASSWORD_HELP, RegisterFormValues, registerSchema } from '../../schemas/auth';
import { AuthLayout } from './AuthLayout';

const FIELDS: ReadonlyArray<keyof RegisterFormValues> = ['name', 'email', 'password', 'confirmPassword'];

export function RegisterPage() {
  const navigate = useNavigate();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const { message } = await registerRequest(values);
      navigate('/login', { replace: true, state: { registered: message } });
    } catch (error) {
      const fields = getFieldErrors(error);
      let matched = false;
      for (const name of FIELDS) {
        const message = fields[String(name)];
        if (message) {
          setError(name, { type: 'server', message });
          matched = true;
        }
      }
      setFormError(matched ? 'Please fix the highlighted fields.' : getErrorMessage(error));
    }
  });

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Submit and track support requests in one place."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-indigo-700 hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {formError && <Alert tone="error">{formError}</Alert>}

        <Input
          label="Full name"
          autoComplete="name"
          placeholder="Jane Doe"
          leftIcon={<User className="h-4 w-4" aria-hidden="true" />}
          error={errors.name?.message}
          {...register('name')}
        />
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="you@company.com"
          leftIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
          error={errors.email?.message}
          {...register('email')}
        />
        <PasswordInput
          label="Password"
          autoComplete="new-password"
          hint={PASSWORD_HELP}
          error={errors.password?.message}
          {...register('password')}
        />
        <PasswordInput
          label="Confirm password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
    </AuthLayout>
  );
}

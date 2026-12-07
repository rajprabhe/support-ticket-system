import { zodResolver } from '@hookform/resolvers/zod';
import { Mail } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link, useLocation } from 'react-router-dom';
import { getErrorMessage, getFieldErrors } from '../../api/errors';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { PasswordInput } from '../../components/ui/PasswordInput';
import { useAuth } from '../../hooks/useAuth';
import { LoginFormValues, loginSchema } from '../../schemas/auth';
import { AuthLayout } from './AuthLayout';

interface LocationState {
  registered?: string;
}

export function LoginPage() {
  const { login } = useAuth();
  const location = useLocation();
  const registeredMessage = (location.state as LocationState | null)?.registered;
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', remember: false },
  });

  // On success the PublicRoute wrapper notices the new session and redirects by role.
  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const user = await login(values);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
    } catch (error) {
      const fields = getFieldErrors(error);
      if (fields.email) setError('email', { type: 'server', message: fields.email });
      setFormError(getErrorMessage(error, 'Invalid email or password.'));
    }
  });

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to manage your support tickets."
      footer={
        <>
          New here?{' '}
          <Link to="/register" className="font-medium text-indigo-700 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {registeredMessage && <Alert tone="success">{registeredMessage}</Alert>}
        {formError && <Alert tone="error">{formError}</Alert>}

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
          autoComplete="current-password"
          placeholder="Your password"
          error={errors.password?.message}
          {...register('password')}
        />

        <label className="flex cursor-pointer items-center gap-2 text-sm text-navy-700">
          <input type="checkbox" className="h-4 w-4 rounded border-navy-300 text-indigo-600 focus:ring-indigo-500" {...register('remember')} />
          Keep me signed in on this device
        </label>

        <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
          {isSubmitting ? 'Logging in…' : 'Log in'}
        </Button>
      </form>
    </AuthLayout>
  );
}

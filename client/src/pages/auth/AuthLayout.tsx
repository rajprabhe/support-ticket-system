import { ReactNode } from 'react';
import { Logo } from '../../components/common/Logo';

export function AuthLayout({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-navy-50 px-4 py-10">
      <Logo className="mb-8" />
      <main className="w-full max-w-md rounded-2xl border border-navy-100 bg-white p-6 shadow-card sm:p-8">
        <h1 className="text-2xl font-semibold tracking-tight text-navy-900">{title}</h1>
        <p className="mt-1.5 text-sm text-navy-600">{subtitle}</p>
        <div className="mt-6">{children}</div>
      </main>
      <p className="mt-6 text-sm text-navy-600">{footer}</p>
    </div>
  );
}

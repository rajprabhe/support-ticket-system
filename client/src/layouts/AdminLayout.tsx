import { LayoutDashboard, ListChecks } from 'lucide-react';
import { AppShell, NavItem } from './AppShell';

const navItems: NavItem[] = [
  {
    to: '/admin/dashboard',
    label: 'Admin Dashboard',
    icon: <LayoutDashboard className="h-5 w-5" />,
    isActive: (path) => path === '/admin/dashboard',
  },
  {
    to: '/admin/tickets',
    label: 'All Tickets',
    icon: <ListChecks className="h-5 w-5" />,
    isActive: (path) => path.startsWith('/admin/tickets'),
  },
];

export function AdminLayout() {
  return <AppShell navItems={navItems} roleLabel="Administrator" homePath="/admin/dashboard" />;
}

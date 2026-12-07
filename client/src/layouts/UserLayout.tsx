import { LayoutDashboard, PlusCircle, Ticket } from 'lucide-react';
import { AppShell, NavItem } from './AppShell';

const navItems: NavItem[] = [
  {
    to: '/dashboard',
    label: 'Dashboard',
    icon: <LayoutDashboard className="h-5 w-5" />,
    isActive: (path) => path === '/dashboard',
  },
  {
    to: '/tickets',
    label: 'My Tickets',
    icon: <Ticket className="h-5 w-5" />,
    isActive: (path) => path.startsWith('/tickets') && path !== '/tickets/new',
  },
  {
    to: '/tickets/new',
    label: 'Create Ticket',
    icon: <PlusCircle className="h-5 w-5" />,
    isActive: (path) => path === '/tickets/new',
  },
];

export function UserLayout() {
  return <AppShell navItems={navItems} roleLabel="Member" homePath="/dashboard" />;
}

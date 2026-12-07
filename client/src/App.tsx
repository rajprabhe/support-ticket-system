import { Toaster } from 'react-hot-toast';
import { Route, Routes } from 'react-router-dom';
import { AdminLayout } from './layouts/AdminLayout';
import { UserLayout } from './layouts/UserLayout';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminTicketsPage } from './pages/admin/AdminTicketsPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { TicketDetailsPage } from './pages/shared/TicketDetailsPage';
import { CreateTicketPage } from './pages/user/CreateTicketPage';
import { DashboardPage } from './pages/user/DashboardPage';
import { EditTicketPage } from './pages/user/EditTicketPage';
import { MyTicketsPage } from './pages/user/MyTicketsPage';
import { AdminRoute } from './routes/AdminRoute';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { PublicRoute } from './routes/PublicRoute';
import { RootRedirect } from './routes/RootRedirect';

export default function App() {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: { color: '#0d1730', border: '1px solid #e9edf6', fontSize: '14px' },
          error: { duration: 6000 },
        }}
      />
      <Routes>
        <Route path="/" element={<RootRedirect />} />

        <Route element={<PublicRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Regular users */}
        <Route element={<ProtectedRoute roles={['user']} />}>
          <Route element={<UserLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/tickets" element={<MyTicketsPage />} />
            <Route path="/tickets/new" element={<CreateTicketPage />} />
            <Route path="/tickets/:id" element={<TicketDetailsPage />} />
            <Route path="/tickets/:id/edit" element={<EditTicketPage />} />
          </Route>
        </Route>

        {/* Administrators */}
        <Route element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin/tickets" element={<AdminTicketsPage />} />
            <Route path="/admin/tickets/:id" element={<TicketDetailsPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}

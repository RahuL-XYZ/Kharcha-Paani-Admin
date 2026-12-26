import { createBrowserRouter, Navigate } from 'react-router-dom';
import RouteLoading from './RouteLoading';

function screen(load) {
  return async () => ({ Component: (await load()).default });
}

export const router = createBrowserRouter([
  {
    path: '/login',
    lazy: screen(() => import('../features/auth/LoginPage')),
    HydrateFallback: RouteLoading,
  },
  {
    path: '/unauthorized',
    lazy: screen(() => import('../features/auth/UnauthorizedPage')),
    HydrateFallback: RouteLoading,
  },
  {
    path: '/',
    lazy: screen(() => import('../layouts/AdminLayout')),
    HydrateFallback: RouteLoading,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', lazy: screen(() => import('../features/dashboard/DashboardPage')) },
      { path: 'users', lazy: screen(() => import('../features/users/UsersPage')) },
      { path: 'users/:userId', lazy: screen(() => import('../features/users/UserDetailsPage')) },
      { path: 'groups', lazy: screen(() => import('../features/groups/GroupsPage')) },
      { path: 'groups/:groupId', lazy: screen(() => import('../features/groups/GroupDetailsPage')) },
      { path: 'expenses', lazy: screen(() => import('../features/expenses/ExpensesPage')) },
      { path: 'expenses/:expenseId', lazy: screen(() => import('../features/expenses/ExpenseDetailsPage')) },
      { path: 'settings', lazy: screen(() => import('../features/settings/SettingsPage')) },
    ],
  },
  { path: '*', lazy: screen(() => import('./NotFoundPage')), HydrateFallback: RouteLoading },
]);

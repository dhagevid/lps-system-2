import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import LoginPage from './features/auth/LoginPage';
import AuthGuard from './features/auth/AuthGuard';
import AdminDashboardPage from './features/admin/dashboard/AdminDashboardPage';
import ManagerDashboardPage from './features/manager/ManagerDashboardPage';
import ManagerDemandPage from './features/manager/ManagerDemandPage';
import SupervisorDashboardPage from './features/supervisor/dashboard/SupervisorDashboardPage';
import OperatorDashboardPage from './features/operator/dashboard/OperatorDashboardPage';
import UserAccountsPage from './features/admin/users/UserAccountsPage';
import DemandManagementPage from './features/admin/demand/DemandManagementPage';
import ModelRegisterPage from './features/admin/models/ModelRegisterPage';
import OrderInboxPage from './features/admin/orders/OrderInboxPage';
import ProductionPlanningPage from './features/manager/ProductionPlanningPage';
import { UserRole } from './config/roles';
import {
  AUTH_LOGIN,
  ADMIN_HOME,
  OPERATOR_HOME,
  SUPERVISOR_DASHBOARD
} from './config/routePaths';
import { getUser } from './lib/storage';

const RoleBasedRedirect = () => {
  const user = getUser();

  if (!user) {
    return <Navigate to={AUTH_LOGIN} replace />;
  }

  switch (user.role) {
    case UserRole.ADMIN:
      return <Navigate to={ADMIN_HOME} replace />;
    case UserRole.SUPERVISOR:
      return <Navigate to="/manager/demand" replace />;
    case UserRole.DEO:
      return <Navigate to={OPERATOR_HOME} replace />;
    default:
      return <Navigate to={AUTH_LOGIN} replace />;
  }
};

const queryClient = new QueryClient();

function App() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path={AUTH_LOGIN} element={<LoginPage />} />

          {/* Protected Routes Area */}
          <Route element={<AuthGuard />}>
            <Route path="*" element={
              <div className="flex h-screen bg-slate-50 overflow-hidden">
                <Sidebar isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />
                <div className="flex-1 flex flex-col min-w-0">
                  <Header onMenuToggle={() => setIsMobileMenuOpen(!isMobileMenuOpen)} />
                  <main className="flex-1 overflow-auto bg-slate-50/30">
                    <Routes>
                      <Route path={ADMIN_HOME}>
                        {/* Shared Routes (Admin + Manager) */}
                        <Route element={<AuthGuard allowedRoles={[UserRole.ADMIN, UserRole.SUPERVISOR]} />}>
                          <Route path="planning" element={<div className="p-8 text-slate-500 font-bold">Planning Chart Module</div>} />
                          <Route path="jobs" element={<div className="p-8 text-slate-500 font-bold">Production Jobs Module</div>} />
                          <Route path="models" element={<ModelRegisterPage />} />
                          <Route path="demand" element={<DemandManagementPage />} />
                          <Route path="orders" element={<OrderInboxPage />} />
                          <Route path="users" element={<UserAccountsPage />} />
                        </Route>

                        {/* Admin Only Dashboard */}
                        <Route element={<AuthGuard allowedRoles={[UserRole.ADMIN]} />}>
                          <Route index element={<AdminDashboardPage />} />
                        </Route>
                      </Route>

                      {/* Supervisor Routes (Previously Manager) */}
                      <Route element={<AuthGuard allowedRoles={[UserRole.SUPERVISOR, UserRole.ADMIN]} />}>
                        <Route path="/manager/dashboard" element={<ManagerDashboardPage />} />
                        <Route path="/manager/demand" element={<ManagerDemandPage />} />
                        <Route path="/manager/planning/:demandId" element={<ProductionPlanningPage />} />
                      </Route>

                      <Route path={SUPERVISOR_DASHBOARD} element={<AuthGuard allowedRoles={[UserRole.SUPERVISOR, UserRole.ADMIN]} />}>
                        <Route index element={<SupervisorDashboardPage />} />
                      </Route>

                      <Route path={OPERATOR_HOME} element={<AuthGuard allowedRoles={[UserRole.DEO, UserRole.ADMIN]} />}>
                        <Route index element={<OperatorDashboardPage />} />
                      </Route>

                      <Route path="/" element={<RoleBasedRedirect />} />
                      <Route path="*" element={<RoleBasedRedirect />} />
                    </Routes>
                  </main>
                </div>
              </div>
            }>
            </Route>
          </Route>

          <Route path="*" element={<Navigate to={AUTH_LOGIN} replace />} />
        </Routes>
      </Router>
    </QueryClientProvider>
  );
}

export default App;

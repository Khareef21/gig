import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { AuthPage } from './pages/AuthPage';
import { CinematicLanding } from './pages/CinematicLanding';
import { StudentDashboard } from './pages/StudentDashboard';
import { DiscoverGigs } from './pages/DiscoverGigs';
import { MyApplications } from './pages/MyApplications';
import { MyTeams } from './pages/MyTeams';
import { SkillProofPage } from './pages/SkillProofPage';
import { PracticeArena } from './pages/PracticeArena';
import { EarningsPage } from './pages/EarningsPage';
import { StudentProfilePage } from './pages/StudentProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { EmployerDashboard } from './pages/EmployerDashboard';
import { EmployerPostGig } from './pages/EmployerPostGig';
import { EmployerManageGigs } from './pages/EmployerManageGigs';
import { EmployerSkillProofReviews } from './pages/EmployerSkillProofReviews';
import { EmployerPayments } from './pages/EmployerPayments';
import { EmployerProfilePage } from './pages/EmployerProfilePage';
import { UserRole } from './types';

const RequireRole: React.FC<{ role: UserRole; children: React.ReactElement }> = ({
  role,
  children,
}) => {
  const { state } = useApp();
  if (state.currentRole !== role) {
    return <Navigate to={state.currentRole === 'employer' ? '/employer' : '/dashboard'} replace />;
  }
  return children;
};

const AppRoutes: React.FC = () => {
  const { state } = useApp();

  if (!state.isAuthenticated) {
    return (
      <Routes>
        <Route path="/" element={<CinematicLanding />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<CinematicLanding />} />
      <Route path="/auth" element={<AuthPage />} />
      <Route
        path="/*"
        element={
          <Layout>
            <Routes>
              {/* Student-only routes */}
              <Route
                path="/dashboard"
                element={
                  <RequireRole role="student">
                    <StudentDashboard />
                  </RequireRole>
                }
              />
              <Route
                path="/discover"
                element={
                  <RequireRole role="student">
                    <DiscoverGigs />
                  </RequireRole>
                }
              />
              <Route
                path="/applications"
                element={
                  <RequireRole role="student">
                    <MyApplications />
                  </RequireRole>
                }
              />
              <Route
                path="/skillproof"
                element={
                  <RequireRole role="student">
                    <SkillProofPage />
                  </RequireRole>
                }
              />
              <Route
                path="/practice"
                element={
                  <RequireRole role="student">
                    <PracticeArena />
                  </RequireRole>
                }
              />
              <Route
                path="/teams"
                element={
                  <RequireRole role="student">
                    <MyTeams />
                  </RequireRole>
                }
              />
              <Route
                path="/earnings"
                element={
                  <RequireRole role="student">
                    <EarningsPage />
                  </RequireRole>
                }
              />
              <Route
                path="/profile"
                element={
                  <RequireRole role="student">
                    <StudentProfilePage />
                  </RequireRole>
                }
              />
              <Route
                path="/settings"
                element={
                  <RequireRole role="student">
                    <SettingsPage />
                  </RequireRole>
                }
              />
              <Route path="/simulator" element={<Navigate to="/dashboard" replace />} />

              {/* Client / Employer-only routes */}
              <Route
                path="/employer"
                element={
                  <RequireRole role="employer">
                    <EmployerDashboard />
                  </RequireRole>
                }
              />
              <Route
                path="/employer/post"
                element={
                  <RequireRole role="employer">
                    <EmployerPostGig />
                  </RequireRole>
                }
              />
              <Route
                path="/employer/gigs"
                element={
                  <RequireRole role="employer">
                    <EmployerManageGigs />
                  </RequireRole>
                }
              />
              <Route path="/employer/applicants" element={<Navigate to="/employer" replace />} />
              <Route
                path="/employer/skillproof"
                element={
                  <RequireRole role="employer">
                    <EmployerSkillProofReviews />
                  </RequireRole>
                }
              />
              <Route path="/employer/teams" element={<Navigate to="/employer" replace />} />
              <Route path="/employer/deliverables" element={<Navigate to="/employer" replace />} />
              <Route
                path="/employer/payments"
                element={
                  <RequireRole role="employer">
                    <EmployerPayments />
                  </RequireRole>
                }
              />
              <Route
                path="/employer/profile"
                element={
                  <RequireRole role="employer">
                    <EmployerProfilePage />
                  </RequireRole>
                }
              />

              <Route
                path="*"
                element={
                  <Navigate
                    to={state.currentRole === 'employer' ? '/employer' : '/dashboard'}
                    replace
                  />
                }
              />
            </Routes>
          </Layout>
        }
      />
    </Routes>
  );
};

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}

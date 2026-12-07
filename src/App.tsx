import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { WorkspaceLayout } from './layouts/WorkspaceLayout';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { DashboardPage } from './pages/DashboardPage';
import { ChatbotPage } from './pages/ChatbotPage';
import { AcademicsPage } from './pages/AcademicsPage';
import { AnnouncementsPage } from './pages/AnnouncementsPage';
import { EventsPage } from './pages/EventsPage';
import { TicketsPage } from './pages/TicketsPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { CareerAssessmentPage } from './pages/CareerAssessmentPage';
import { CareerDashboardPage } from './pages/CareerDashboardPage';
import { FacultyDashboardPage } from './pages/FacultyDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import type { UserRole } from './types/campusiq';
import { LearningDashboard } from './features/learning/pages/LearningDashboard';
import { SubjectExplorer } from './features/learning/pages/SubjectExplorer';
import { EngineeringTutor } from './features/learning/pages/EngineeringTutor';
import { GamesPage } from './features/learning/pages/GamesPage';
import { FlashcardsPage } from './features/learning/pages/FlashcardsPage';
import { LearningProgressPage } from './features/learning/pages/LearningProgressPage';

function FullScreenSpinner() {
  return (
    <div className="min-h-screen bg-[#0B1020] text-[#F8FAFC] flex items-center justify-center">
      <div className="text-center space-y-2">
        <div className="w-8 h-8 rounded-full border-2 border-[#8B5CF6] border-t-transparent animate-spin mx-auto" />
        <p className="text-xs text-[#94A3B8]">Loading CampusIQ...</p>
      </div>
    </div>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { authReady, firebaseUser, profile, loading } = useAuth();
  if (!authReady || loading) return <FullScreenSpinner />;
  if (!firebaseUser) return <Navigate to="/auth" replace />;
  if (profile && !profile.onboardingCompleted) return <Navigate to="/onboarding" replace />;
  return <>{children}</>;
}

function OnboardingGuard({ children }: { children: React.ReactNode }) {
  const { authReady, firebaseUser, loading } = useAuth();
  if (!authReady || loading) return <FullScreenSpinner />;
  if (!firebaseUser) return <Navigate to="/auth" replace />;
  return <>{children}</>;
}

function RoleRoute({
  allowed,
  children,
}: {
  allowed: UserRole[];
  children: React.ReactNode;
}) {
  const { profile } = useAuth();
  if (!profile || !allowed.includes(profile.role)) {
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <BrowserRouter>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route
                path="/onboarding"
                element={
                  <OnboardingGuard>
                    <OnboardingPage />
                  </OnboardingGuard>
                }
              />

              <Route
                element={
                  <ProtectedRoute>
                    <WorkspaceLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/chat" element={<ChatbotPage />} />
                <Route path="/academics" element={<AcademicsPage />} />
                <Route path="/announcements" element={<AnnouncementsPage />} />
                <Route path="/events" element={<EventsPage />} />
                <Route path="/tickets" element={<TicketsPage />} />
                <Route path="/resources" element={<ResourcesPage />} />
                <Route path="/learning" element={<LearningDashboard />} />
                <Route path="/learning/ai-for-engineers" element={<LearningDashboard />} />
                <Route path="/learning/subjects" element={<SubjectExplorer />} />
                <Route path="/learning/tutor" element={<EngineeringTutor />} />
                <Route path="/learning/games" element={<GamesPage />} />
                <Route path="/learning/flashcards" element={<FlashcardsPage />} />
                <Route path="/learning/progress" element={<LearningProgressPage />} />
                <Route path="/career" element={<CareerDashboardPage />} />
                <Route path="/career/assessment" element={<CareerAssessmentPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/settings" element={<SettingsPage />} />

                <Route
                  path="/faculty"
                  element={
                    <RoleRoute allowed={['FACULTY', 'ADMIN']}>
                      <FacultyDashboardPage />
                    </RoleRoute>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <RoleRoute allowed={['ADMIN']}>
                      <AdminDashboardPage />
                    </RoleRoute>
                  }
                />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            </BrowserRouter>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

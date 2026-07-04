import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Jobs from './pages/Jobs';
import JobDetails from './pages/JobDetails';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import NotFound from './pages/NotFound';

// Candidate Pages
import CandidateDashboard from './pages/Candidate/Dashboard';
import CandidateProfile from './pages/Candidate/Profile';

// Employer Pages
import EmployerDashboard from './pages/Employer/Dashboard';
import PostJob from './pages/Employer/PostJob';
import ApplicantsList from './pages/Employer/ApplicantsList';
import CompanySettings from './pages/Employer/CompanySettings';

// Admin Pages
import AdminDashboard from './pages/Admin/Dashboard';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route
              path="/"
              element={
                <MainLayout>
                  <Home />
                </MainLayout>
              }
            />
            <Route
              path="/jobs"
              element={
                <MainLayout>
                  <Jobs />
                </MainLayout>
              }
            />
            <Route
              path="/jobs/:id"
              element={
                <MainLayout>
                  <JobDetails />
                </MainLayout>
              }
            />
            <Route
              path="/login"
              element={
                <MainLayout>
                  <Login />
                </MainLayout>
              }
            />
            <Route
              path="/register"
              element={
                <MainLayout>
                  <Register />
                </MainLayout>
              }
            />
            <Route
              path="/forgot-password"
              element={
                <MainLayout>
                  <ForgotPassword />
                </MainLayout>
              }
            />
            <Route
              path="/reset-password/:token"
              element={
                <MainLayout>
                  <ResetPassword />
                </MainLayout>
              }
            />

            {/* Candidate Protected Routes */}
            <Route
              path="/candidate/dashboard"
              element={
                <ProtectedRoute allowedRoles={['candidate']}>
                  <MainLayout>
                    <CandidateDashboard />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/candidate/profile"
              element={
                <ProtectedRoute allowedRoles={['candidate']}>
                  <MainLayout>
                    <CandidateProfile />
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            {/* Employer Protected Routes */}
            <Route
              path="/employer/dashboard"
              element={
                <ProtectedRoute allowedRoles={['employer']}>
                  <MainLayout>
                    <EmployerDashboard />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/employer/post-job"
              element={
                <ProtectedRoute allowedRoles={['employer']}>
                  <MainLayout>
                    <PostJob />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/employer/post-job/:id"
              element={
                <ProtectedRoute allowedRoles={['employer']}>
                  <MainLayout>
                    <PostJob />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/employer/applicants/:id"
              element={
                <ProtectedRoute allowedRoles={['employer', 'admin']}>
                  <MainLayout>
                    <ApplicantsList />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/employer/company-settings"
              element={
                <ProtectedRoute allowedRoles={['employer']}>
                  <MainLayout>
                    <CompanySettings />
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            {/* Admin Protected Routes */}
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <MainLayout>
                    <AdminDashboard />
                  </MainLayout>
                </ProtectedRoute>
              }
            />

            {/* 404 Catch-All */}
            <Route
              path="*"
              element={
                <MainLayout>
                  <NotFound />
                </MainLayout>
              }
            />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ApplicationsList from './pages/ApplicationsList';
import ApplicationDetail from './pages/ApplicationDetail';
import UsersList from './pages/UsersList';
import UserDetail from './pages/UserDetail';
import KycQueue from './pages/KycQueue';
import KycReview from './pages/KycReview';
import AuditLogs from './pages/AuditLogs';
import IntegrationMonitoring from './pages/IntegrationMonitoring';
import Reporting from './pages/Reporting';
import TermsList from './pages/TermsList';
import TermsDetail from './pages/TermsDetail';
import Admin from './pages/Admin';
import DemoControls from './pages/DemoControls';

import './styles/App.css';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public route */}
          <Route path="/login" element={<Login />} />

          {/* Protected routes with layout */}
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <Layout>
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/applications" element={<ApplicationsList />} />
                    <Route path="/applications/:id" element={<ApplicationDetail />} />
                    <Route path="/users" element={<UsersList />} />
                    <Route path="/users/:id" element={<UserDetail />} />
                    <Route path="/kyc" element={<KycQueue />} />
                    <Route path="/kyc/:userId" element={<KycReview />} />
                    <Route path="/audit" element={<AuditLogs />} />
                    <Route path="/integration" element={<IntegrationMonitoring />} />
                    <Route path="/reports" element={<Reporting />} />
                    <Route path="/terms" element={<TermsList />} />
                    <Route path="/terms/:id" element={<TermsDetail />} />
                    <Route path="/admin" element={<Admin />} />
                    <Route path="/demo" element={<DemoControls />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </Layout>
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;


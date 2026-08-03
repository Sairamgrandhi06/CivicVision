import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage';

import { CitizenLayout } from '../components/layout/CitizenLayout';
import { CitizenDashboardPage } from '../pages/citizen/CitizenDashboardPage';
import { ProfilePage } from '../pages/citizen/ProfilePage';
import { MyComplaintsPage } from '../pages/citizen/MyComplaintsPage';
import { ComplaintDetailPage } from '../pages/citizen/ComplaintDetailPage';
import { ReportIssuePage } from '../pages/citizen/ReportIssuePage';
import { ComplaintMapPage } from '../pages/citizen/ComplaintMapPage';
import { NotificationsPage } from '../pages/citizen/NotificationsPage';
import { SavedLocationsPage } from '../pages/citizen/SavedLocationsPage';
import { SettingsPage } from '../pages/citizen/SettingsPage';
import { HelpSupportPage } from '../pages/citizen/HelpSupportPage';

import { OfficerDashboardPage } from '../pages/officer/OfficerDashboardPage';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { GisMapPage } from '../pages/admin/GisMapPage';
import { ProtectedRoute } from '../components/common/ProtectedRoute';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      {/* Citizen Smart City Portal Routes */}
      <Route element={<ProtectedRoute allowedRoles={['ROLE_CITIZEN']} />}>
        <Route element={<CitizenLayout />}>
          <Route path="/citizen/dashboard" element={<CitizenDashboardPage />} />
          <Route path="/citizen/profile" element={<ProfilePage />} />
          <Route path="/citizen/complaints" element={<MyComplaintsPage />} />
          <Route path="/citizen/complaints/:id" element={<ComplaintDetailPage />} />
          <Route path="/citizen/report-issue" element={<ReportIssuePage />} />
          <Route path="/citizen/submit" element={<ReportIssuePage />} />
          <Route path="/citizen/map" element={<ComplaintMapPage />} />
          <Route path="/citizen/notifications" element={<NotificationsPage />} />
          <Route path="/citizen/saved-locations" element={<SavedLocationsPage />} />
          <Route path="/citizen/settings" element={<SettingsPage />} />
          <Route path="/citizen/help" element={<HelpSupportPage />} />
        </Route>
      </Route>

      {/* Field Officer Routes */}
      <Route element={<ProtectedRoute allowedRoles={['ROLE_FIELD_OFFICER']} />}>
        <Route path="/officer/dashboard" element={<OfficerDashboardPage />} />
      </Route>

      {/* Municipal Administrator Routes */}
      <Route element={<ProtectedRoute allowedRoles={['ROLE_ADMIN']} />}>
        <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
        <Route path="/admin/gis" element={<GisMapPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

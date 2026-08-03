import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage';
import { CitizenDashboardPage } from '../pages/citizen/CitizenDashboardPage';
import { ReportIssuePage } from '../pages/citizen/ReportIssuePage';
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

      <Route element={<ProtectedRoute allowedRoles={['ROLE_CITIZEN']} />}>
        <Route path="/citizen/dashboard" element={<CitizenDashboardPage />} />
        <Route path="/citizen/report-issue" element={<ReportIssuePage />} />
        <Route path="/citizen/submit" element={<ReportIssuePage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['ROLE_FIELD_OFFICER']} />}>
        <Route path="/officer/dashboard" element={<OfficerDashboardPage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['ROLE_ADMIN']} />}>
        <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
        <Route path="/admin/gis" element={<GisMapPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

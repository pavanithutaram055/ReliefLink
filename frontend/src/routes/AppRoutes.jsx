import { Navigate, Route, Routes } from 'react-router-dom'
import { ROLES } from '../utils/constants'
import ProtectedRoute from './ProtectedRoute'

import PublicLayout from '../layouts/PublicLayout'
import AuthLayout from '../layouts/AuthLayout'
import DashboardLayout from '../layouts/DashboardLayout'

// Public & Auth
import LandingPage from '../pages/public/LandingPage'
import LoginPage from '../pages/auth/LoginPage'
import RegisterPage from '../pages/auth/RegisterPage'
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage'
import ResetPasswordPage from '../pages/auth/ResetPasswordPage'
import VerificationStatusPage from '../pages/auth/VerificationStatusPage'
import UnauthorizedPage from '../pages/auth/UnauthorizedPage'
import SessionExpiredPage from '../pages/auth/SessionExpiredPage'

// Shared authenticated views
import RequestDetailPage from '../pages/shared/RequestDetailPage'
import NotificationsPage from '../pages/shared/NotificationsPage'
import ProfilePage from '../pages/shared/ProfilePage'

// Admin
import AdminDashboard from '../pages/admin/AdminDashboard'
import AdminCommunicationsPage from '../pages/admin/AdminCommunicationsPage'
import AdminVerificationsPage from '../pages/admin/AdminVerificationsPage'
import AdminUsersPage from '../pages/admin/AdminUsersPage'
import AdminRequestsPage from '../pages/admin/AdminRequestsPage'
import AdminDuplicatesPage from '../pages/admin/AdminDuplicatesPage'
import AdminDisastersPage from '../pages/admin/AdminDisastersPage'
import AdminOperationsPage from '../pages/admin/AdminOperationsPage'
import AdminMapPage from '../pages/admin/AdminMapPage'
import AdminActivityLogPage from '../pages/admin/AdminActivityLogPage'

// NGO
import NgoDashboard from '../pages/ngo/NgoDashboard'
import NgoRequestsPage from '../pages/ngo/NgoRequestsPage'
import NgoResourcesPage from '../pages/ngo/NgoResourcesPage'
import NgoDeliveriesPage from '../pages/ngo/NgoDeliveriesPage'
import NgoProfilePage from '../pages/ngo/NgoProfilePage'
import NgoMapPage from '../pages/ngo/NgoMapPage'

// Coordinator (Field Controller)
import CoordinatorDashboard from '../pages/coordinator/CoordinatorDashboard'
import CoordinatorVerificationsPage from '../pages/coordinator/CoordinatorVerificationsPage'
import CoordinatorWeatherPage from '../pages/coordinator/CoordinatorWeatherPage'
import CoordinatorNgoCoordinationPage from '../pages/coordinator/CoordinatorNgoCoordinationPage'
import CoordinatorDispatchPage from '../pages/coordinator/CoordinatorDispatchPage'
import CoordinatorBeneficiariesPage from '../pages/coordinator/CoordinatorBeneficiariesPage'
import CoordinatorDiscrepanciesPage from '../pages/coordinator/CoordinatorDiscrepanciesPage'
import CoordinatorMapPage from '../pages/coordinator/CoordinatorMapPage'

// Volunteer
import VolunteerDashboard from '../pages/volunteer/VolunteerDashboard'
import VolunteerSubmitRequestPage from '../pages/volunteer/VolunteerSubmitRequestPage'
import VolunteerRequestsPage from '../pages/volunteer/VolunteerRequestsPage'
import VolunteerTasksPage from '../pages/volunteer/VolunteerTasksPage'
import VolunteerHistoryPage from '../pages/volunteer/VolunteerHistoryPage'
import VolunteerMapPage from '../pages/volunteer/VolunteerMapPage'

// General Citizen / Beneficiary (USER)
import BeneficiaryDashboard from '../pages/beneficiary/BeneficiaryDashboard'
import BeneficiarySubmitPage from '../pages/beneficiary/BeneficiarySubmitPage'
import BeneficiaryHistoryPage from '../pages/beneficiary/BeneficiaryHistoryPage'
import BeneficiaryMapPage from '../pages/beneficiary/BeneficiaryMapPage'

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Landing */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
      </Route>

      {/* Auth & Security Screens */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/verification-status" element={<VerificationStatusPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route path="/session-expired" element={<SessionExpiredPage />} />
      </Route>

      {/* Shared Authenticated Routes (All 5 Roles) */}
      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/requests/:id" element={<RequestDetailPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>

      {/* ADMIN Workspace */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="communications" element={<AdminCommunicationsPage />} />
        <Route path="verifications" element={<AdminVerificationsPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="requests" element={<AdminRequestsPage />} />
        <Route path="duplicates" element={<AdminDuplicatesPage />} />
        <Route path="disasters" element={<AdminDisastersPage />} />
        <Route path="operations" element={<AdminOperationsPage />} />
        <Route path="map" element={<AdminMapPage />} />
        <Route path="activity" element={<AdminActivityLogPage />} />
      </Route>

      {/* NGO Workspace */}
      <Route
        path="/ngo"
        element={
          <ProtectedRoute allowedRoles={[ROLES.NGO]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<NgoDashboard />} />
        <Route path="requests" element={<NgoRequestsPage />} />
        <Route path="resources" element={<NgoResourcesPage />} />
        <Route path="deliveries" element={<NgoDeliveriesPage />} />
        <Route path="profile" element={<NgoProfilePage />} />
        <Route path="map" element={<NgoMapPage />} />
      </Route>

      {/* COORDINATOR / Field Controller Workspace */}
      <Route
        path="/coordinator"
        element={
          <ProtectedRoute allowedRoles={[ROLES.COORDINATOR]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<CoordinatorDashboard />} />
        <Route path="verifications" element={<CoordinatorVerificationsPage />} />
        <Route path="weather" element={<CoordinatorWeatherPage />} />
        <Route path="ngo-coordination" element={<CoordinatorNgoCoordinationPage />} />
        <Route path="dispatch" element={<CoordinatorDispatchPage />} />
        <Route path="beneficiaries" element={<CoordinatorBeneficiariesPage />} />
        <Route path="discrepancies" element={<CoordinatorDiscrepanciesPage />} />
        <Route path="map" element={<CoordinatorMapPage />} />
      </Route>

      {/* VOLUNTEER Workspace */}
      <Route
        path="/volunteer"
        element={
          <ProtectedRoute allowedRoles={[ROLES.VOLUNTEER]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<VolunteerDashboard />} />
        <Route path="submit" element={<VolunteerSubmitRequestPage />} />
        <Route path="requests" element={<VolunteerRequestsPage />} />
        <Route path="tasks" element={<VolunteerTasksPage />} />
        <Route path="history" element={<VolunteerHistoryPage />} />
        <Route path="map" element={<VolunteerMapPage />} />
      </Route>

      {/* USER / General Citizen Workspace */}
      <Route
        path="/user"
        element={
          <ProtectedRoute allowedRoles={[ROLES.USER]}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<BeneficiaryDashboard />} />
        <Route path="submit" element={<BeneficiarySubmitPage />} />
        <Route path="history" element={<BeneficiaryHistoryPage />} />
        <Route path="map" element={<BeneficiaryMapPage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

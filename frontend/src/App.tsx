import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Layout } from "./components/Layout";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { VerifyEmailPage } from "./pages/VerifyEmailPage";
import { ForgotPasswordPage } from "./pages/ForgotPasswordPage";
import { ResetPasswordPage } from "./pages/ResetPasswordPage";
import { PrivacyPolicyPage } from "./pages/PrivacyPolicyPage";
import { MyPetsPage } from "./pages/owner/MyPetsPage";
import { SelectVetPage } from "./pages/owner/SelectVetPage";
import { VetMapPage } from "./pages/owner/VetMapPage";
import { VetProfilePage } from "./pages/owner/VetProfilePage";
import { BookAppointmentPage } from "./pages/owner/BookAppointmentPage";
import { MyAppointmentsPage } from "./pages/owner/MyAppointmentsPage";
import { CareGuidePage } from "./pages/owner/CareGuidePage";
import { CareRemindersPage } from "./pages/owner/CareRemindersPage";
import { DashboardPage as OwnerDashboardPage } from "./pages/owner/DashboardPage";
import { CalendarPage } from "./pages/vet/CalendarPage";
import { AvailabilitySettingsPage } from "./pages/vet/AvailabilitySettingsPage";
import { AppointmentDetailPage } from "./pages/vet/AppointmentDetailPage";
import { PetHistorySearchPage } from "./pages/vet/PetHistorySearchPage";
import { DashboardPage as VetDashboardPage } from "./pages/vet/DashboardPage";
import { PendingVetsPage } from "./pages/admin/PendingVetsPage";

function HomePage() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.isAdmin) return <Navigate to="/admin/pending-vets" replace />;
  if (user.role === "pet_owner") return <OwnerDashboardPage />;
  return <VetDashboardPage />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/privacy" element={<PrivacyPolicyPage />} />

          <Route element={<Layout />}>
            <Route path="/" element={<HomePage />} />

            <Route
              path="/pets"
              element={
                <ProtectedRoute allowedRole="pet_owner">
                  <MyPetsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/vets"
              element={
                <ProtectedRoute allowedRole="pet_owner">
                  <SelectVetPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/vets/map"
              element={
                <ProtectedRoute allowedRole="pet_owner">
                  <VetMapPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/vets/:vetId"
              element={
                <ProtectedRoute allowedRole="pet_owner">
                  <VetProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/vets/:vetId/book"
              element={
                <ProtectedRoute allowedRole="pet_owner">
                  <BookAppointmentPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/appointments"
              element={
                <ProtectedRoute allowedRole="pet_owner">
                  <MyAppointmentsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/care-guide"
              element={
                <ProtectedRoute allowedRole="pet_owner">
                  <CareGuidePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/care-reminders"
              element={
                <ProtectedRoute allowedRole="pet_owner">
                  <CareRemindersPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/vet/calendar"
              element={
                <ProtectedRoute allowedRole="vet_admin">
                  <CalendarPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/vet/availability"
              element={
                <ProtectedRoute allowedRole="vet_admin">
                  <AvailabilitySettingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/vet/appointments/:id"
              element={
                <ProtectedRoute allowedRole="vet_admin">
                  <AppointmentDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/vet/pet-history"
              element={
                <ProtectedRoute allowedRole="vet_admin">
                  <PetHistorySearchPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/pending-vets"
              element={
                <ProtectedRoute adminOnly>
                  <PendingVetsPage />
                </ProtectedRoute>
              }
            />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

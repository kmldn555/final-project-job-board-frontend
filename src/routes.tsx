import { createBrowserRouter, Navigate } from "react-router";
import Home from "./pages/HomePage";
import CompanyReviewPage from "./pages/CompanyReviewPage";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import FormReview from "./components/company_review/FormReview";
import JobsRoute from "./components/jobs/JobsRoute";
import JobDetailPage from "./pages/JobDetailPage";
import CreateAssessmentPage from "./pages/skill_assessment/developer/CreateAssessmentPage";
import AssessmentListPage from "./pages/skill_assessment/developer/AssessmentListPage";
import EditAssessmentPage from "./pages/skill_assessment/developer/EditAssessmentPage";
import AssessmentListingPage from "./pages/skill_assessment/user/AssessmentListPage";
import AssessmentHistory from "./pages/skill_assessment/user/AssessmentHistoryPage";
import AssessmentDetailPage from "./pages/skill_assessment/user/AssessmentDetailPage";
import AssessmentResultPage from "./pages/skill_assessment/user/AssessmentResultPage";
import CertificateVerificationPage from "./pages/skill_assessment/public/CertificateVerificationPage";
import AssessmentWorkspacePage from "./pages/skill_assessment/user/AssessmentWorkspacePage";
import { AdminLayout } from "./components/layout/AdminLayout";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import VerifyEmailPage from "./pages/VerifyEmailPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import ProtectedRoute from "./components/auth/ProtectedRoute";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/register",
    element: <RegisterPage />,
  },
  {
    path: "/verify-email",
    element: <VerifyEmailPage />,
  },
  {
    path: "/forgot-password",
    element: <ForgotPasswordPage />,
  },
  {
    path: "/reset-password",
    element: <ResetPasswordPage />,
  },
  {
    path: "/jobs",
    element: <JobsRoute />,
  },
  {
    path: "/jobs/:id",
    element: <JobDetailPage />,
  },
  {
    path: "/company-review",
    element: <CompanyReviewPage />,
  },
  // Company Admin routes wrapped with AdminLayout (includes AdminSidebar & AdminHeader)
  {
    path: "/admin-dashboard",
    element: (
      <ProtectedRoute allowedRoles={["ADMIN"]}>
        <Navigate to="/admin/analytics" replace />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin",
    element: (
      <ProtectedRoute allowedRoles={["ADMIN"]}>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/admin/analytics" replace />,
      },
      {
        path: "jobs/:jobId",
        element: <JobDetailPage />,
      },
      {
        path: "analytics",
        element: <AdminDashboardPage />,
      },
    ],
  },

  {
    path: "/form-review",
    element: (
      <ProtectedRoute allowedRoles={["USER"]}>
        <FormReview />
      </ProtectedRoute>
    ),
  },
  // Developer SKill Assessment
  {
    path: "/developer-dashboard",
    element: (
      <ProtectedRoute allowedRoles={["DEVELOPER"]}>
        <Navigate to="/list-assessment" replace />
      </ProtectedRoute>
    ),
  },
  {
    path: "/create-assessment",
    element: (
      <ProtectedRoute allowedRoles={["DEVELOPER"]}>
        <CreateAssessmentPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/list-assessment",
    element: (
      <ProtectedRoute allowedRoles={["DEVELOPER"]}>
        <AssessmentListPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/edit-assessment",
    element: (
      <ProtectedRoute allowedRoles={["DEVELOPER"]}>
        <EditAssessmentPage />
      </ProtectedRoute>
    ),
  },
  // User Skill Assessment
  {
    path: "/user-list-assessment",
    element: (
      <ProtectedRoute allowedRoles={["USER"]}>
        <AssessmentListingPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/assessment-history",
    element: (
      <ProtectedRoute allowedRoles={["USER"]}>
        <AssessmentHistory />
      </ProtectedRoute>
    ),
  },
  {
    path: "/assessment-detail",
    element: (
      <ProtectedRoute allowedRoles={["USER"]}>
        <AssessmentDetailPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/assessment-result",
    element: (
      <ProtectedRoute allowedRoles={["USER"]}>
        <AssessmentResultPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/assessment-workspace",
    element: (
      <ProtectedRoute allowedRoles={["USER"]}>
        <AssessmentWorkspacePage />
      </ProtectedRoute>
    ),
  },
  //public
  {
    path: "/verification-certificate",
    element: <CertificateVerificationPage />,
  },
]);

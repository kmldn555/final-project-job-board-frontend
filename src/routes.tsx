import { createBrowserRouter, Navigate } from "react-router";
import CompanyReviewPage from "./company_review/pages/CompanyReviewPage";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import JobsRoute from "./components/jobs/JobsRoute";
import { AdminLayout } from "./components/layout/AdminLayout";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import Home from "./pages/HomePage";
import JobDetailPage from "./pages/JobDetailPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import AssessmentListPage from "./skill_assessment/pages/developer/AssessmentListPage";
import CreateAssessmentPage from "./skill_assessment/pages/developer/CreateAssessmentPage";
import EditAssessmentPage from "./skill_assessment/pages/developer/EditAssessmentPage";
import CertificateVerificationPage from "./skill_assessment/pages/public/CertificateVerificationPage";
import AssessmentDetailPage from "./skill_assessment/pages/user/AssessmentDetailPage";
import AssessmentHistory from "./skill_assessment/pages/user/AssessmentHistoryPage";
import AssessmentListingPage from "./skill_assessment/pages/user/AssessmentListPage";
import AssessmentResultPage from "./skill_assessment/pages/user/AssessmentResultPage";
import AssessmentWorkspacePage from "./skill_assessment/pages/user/AssessmentWorkspacePage";
import VerifyEmailPage from "./pages/VerifyEmailPage";
import { AdminDashboardPage } from "./pages/admin-dashboard/AdminDashboardPage";
import { JobListPage } from "./pages/admin-dashboard/JobListPage";
import { PreTestBuilderPage } from "./pages/admin-dashboard/PreTestBuilderPage";
import { ApplicantPreTestPage } from "./pages/admin-dashboard/ApplicantPreTestPage";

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
    path: "/companies/:slug/reviews",
    element: <CompanyReviewPage />,
  },
  // Company Admin routes wrapped with AdminLayout (includes AdminSidebar & AdminHeader)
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
        path: "jobs",
        element: <JobListPage />,
      },
      {
        path: "jobs/:jobId",
        element: <JobDetailPage />,
      },
      {
        path: "analytics",
        element: <AdminDashboardPage />,
      },
      {
        path: "jobs/:jobId/pre-test",
        element: <PreTestBuilderPage />,
      },
    ],
  },
  {
    path: "/jobs/:jobId/pre-test",
    element: (
      <ProtectedRoute allowedRoles={["USER", "ADMIN"]}>
        <ApplicantPreTestPage />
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
    path: "/edit-assessment/:id",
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

import { createBrowserRouter, Navigate } from "react-router";
import { NuqsAdapter } from "nuqs/adapters/react-router/v8";
import CompanyReviewPage from "./company_review/pages/CompanyReviewPage";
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
import { UserLayout } from "./components/layout/UserLayout";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import UserDashboardPage from "./pages/UserDashboardPage";
import ProfilePage from "./pages/ProfilePage";
import SavedJobsPage from "./pages/SavedJobsPage";
import ApplicationsPage from "./pages/ApplicationsPage";
import ApplicationDetailPage from "./pages/ApplicationDetailPage";
import AppShell from "./components/layout/AppShell";
import NotFoundPage from "./pages/NotFoundPage";
import CompanyListingPage from "./pages/CompanyListingPage";
import CompanyDetailPage from "./pages/CompanyDetailPage";
import CompanyProfilePage from "./pages/CompanyProfilePage";
import { JobListPage } from "./pages/admin-dashboard/JobListPage";
import { PreTestBuilderPage } from "./pages/admin-dashboard/PreTestBuilderPage";
import { ApplicantPreTestPage } from "./pages/admin-dashboard/ApplicantPreTestPage";
import { AdminJobDetailPage } from "./pages/admin-dashboard/AdminJobDetailPage";
import { InterviewListPage } from "./pages/admin-dashboard/InterviewListPage";
import { AnalyticsDashboardPage } from "./pages/admin-dashboard/AnalyticsDashboardPage";
import AchievementsCard from "./skill_assessment/components/user/achievementCard";
import DeveloperDashboardPage from "./pages/developer_dashboard/DeveloperDashboardPage";
import { DeveloperLayout } from "./components/layout/DeveloperLayout";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/user-dashboard",
    element: (
      <ProtectedRoute allowedRoles={["USER"]}>
        <UserLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <UserDashboardPage />,
      },
    ],
  },
  {
    path: "/profile",
    element: (
      <ProtectedRoute allowedRoles={["USER"]}>
        <ProfilePage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/saved-jobs",
    element: (
      <ProtectedRoute allowedRoles={["USER"]}>
        <NuqsAdapter>
          <SavedJobsPage />
        </NuqsAdapter>
      </ProtectedRoute>
    ),
  },
  {
    path: "/applications",
    element: (
      <ProtectedRoute allowedRoles={["USER"]}>
        <UserLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <ApplicationsPage />,
      },
      {
        path: ":id",
        element: <ApplicationDetailPage />,
      },
    ],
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
  // Halaman job dipakai guest maupun kandidat: AppShell memilih shell yang sesuai.
  {
    element: <AppShell />,
    children: [
      {
        path: "/jobs",
        element: (
          <NuqsAdapter>
            <JobsRoute />
          </NuqsAdapter>
        ),
      },
      {
        path: "/jobs/:id",
        element: <JobDetailPage />,
      },
      {
        path: "/companies",
        element: (
          <NuqsAdapter>
            <CompanyListingPage />
          </NuqsAdapter>
        ),
      },
      {
        path: "/companies/:slug",
        element: <CompanyDetailPage />,
      },
      // Halaman 404 sendiri untuk URL yang tidak dikenal.
      {
        path: "*",
        element: <NotFoundPage />,
      },
    ],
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
        path: "analytics",
        element: <AnalyticsDashboardPage />,
      },
      {
        path: "company-profile",
        element: <CompanyProfilePage />,
      },
      {
        path: "jobs/:jobId/pre-test",
        element: <PreTestBuilderPage />,
      },
      {
        path: "jobs/:jobId",
        element: <AdminJobDetailPage />,
      },
      { path: "interviews", element: <InterviewListPage /> },
    ],
  },
  {
    path: "/jobs/:jobId/pre-test",
    element: (
      <ProtectedRoute allowedRoles={["USER"]}>
        <ApplicantPreTestPage />
      </ProtectedRoute>
    ),
  },

  // skill assessment developer side
  {
    element: (
      <ProtectedRoute allowedRoles={["DEVELOPER"]}>
        <DeveloperLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        path: "/developer-dashboard",
        element: <DeveloperDashboardPage />,
      },
      {
        path: "/list-assessment",
        element: <AssessmentListPage />,
      },
      {
        path: "/create-assessment",
        element: <CreateAssessmentPage />,
      },
      {
        path: "/edit-assessment/:id",
        element: <EditAssessmentPage />,
      },
      {
        path: "/developer/transactions",
        element: <div>Transactions</div>,
      },
      {
        path: "/developer/user-subscriptions",
        element: <div>User Subscriptions</div>,
      },
      {
        path: "/developer/analytics",
        element: <AnalyticsDashboardPage scope="developer" />,
      },
    ],
  },

  // skill assessment user side
  {
    element: (
      <ProtectedRoute allowedRoles={["USER"]}>
        <UserLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        path: "/user-list-assessment",
        element: <AssessmentListingPage />,
      },
      {
        path: "/assessment-history",
        element: <AssessmentHistory />,
      },
      {
        path: "/assessment-detail/:assessmentId",
        element: <AssessmentDetailPage />,
      },
      {
        path: "/assessment-result/:attemptId",
        element: <AssessmentResultPage />,
      },
      {
        path: "/assessment-workspace/:attemptId",
        element: <AssessmentWorkspacePage />,
      },
      {
        path: "/assessment-certificates",
        element: <AchievementsCard />,
      },
    ],
  },

  //public
  {
    path: "/verification-certificate",
    element: <CertificateVerificationPage />,
  },
]);

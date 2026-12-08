import { createBrowserRouter, Navigate } from "react-router";
import Home from "./pages/HomePage";
import CompanyReviewPage from "./pages/CompanyReviewPage";
import { AdminDashboardPage } from "./pages/admin-dashboard/AdminDashboardPage";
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
import { JobListPage } from "./pages/admin-dashboard/JobListPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Home />,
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
    path: "/admin",
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, element: <Navigate to="/admin/analytics" replace /> },
          { path: "jobs/:jobId", element: <JobDetailPage /> },
          { path: "analytics", element: <AdminDashboardPage /> },
          { path: "jobs", element: <JobListPage /> },
          { path: "jobs/:jobId", element: <JobDetailPage /> },
        ],
      },
    ],
  },

  {
    path: "/form-review",
    element: <FormReview />,
  },
  {
    path: "/create-assessment",
    element: <CreateAssessmentPage />,
  },
  // Developer SKill Assessment
  {
    path: "/list-assessment",
    element: <AssessmentListPage />,
  },
  {
    path: "/edit-assessment",
    element: <EditAssessmentPage />,
  },
  // User Skill Assessment
  {
    path: "/user-list-assessment",
    element: <AssessmentListingPage />,
  },
  {
    path: "/assessment-history",
    element: <AssessmentHistory />,
  },
  {
    path: "/assessment-detail",
    element: <AssessmentDetailPage />,
  },
  {
    path: "/assessment-result",
    element: <AssessmentResultPage />,
  },
  {
    path: "/assessment-workspace",
    element: <AssessmentWorkspacePage />,
  },
  //public
  {
    path: "/verification-certificate",
    element: <CertificateVerificationPage />,
  },
]);

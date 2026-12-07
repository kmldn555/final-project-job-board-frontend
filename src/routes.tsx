import { createBrowserRouter } from "react-router";
import CompanyReviewPage from "./company_review/pages/CompanyReviewPage";
import JobsRoute from "./components/jobs/JobsRoute";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import Home from "./pages/HomePage";
import JobDetailPage from "./pages/JobDetailPage";
import AssessmentListPage from "./pages/skill_assessment/developer/AssessmentListPage";
import CreateAssessmentPage from "./pages/skill_assessment/developer/CreateAssessmentPage";
import EditAssessmentPage from "./pages/skill_assessment/developer/EditAssessmentPage";
import CertificateVerificationPage from "./pages/skill_assessment/public/CertificateVerificationPage";
import AssessmentDetailPage from "./pages/skill_assessment/user/AssessmentDetailPage";
import AssessmentHistory from "./pages/skill_assessment/user/AssessmentHistoryPage";
import AssessmentListingPage from "./pages/skill_assessment/user/AssessmentListPage";
import AssessmentResultPage from "./pages/skill_assessment/user/AssessmentResultPage";
import AssessmentWorkspacePage from "./pages/skill_assessment/user/AssessmentWorkspacePage";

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
    path: "/companies/:slug/reviews",
    element: <CompanyReviewPage />,
  },
  {
    path: "/admin-dashboard",
    element: <AdminDashboardPage />,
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

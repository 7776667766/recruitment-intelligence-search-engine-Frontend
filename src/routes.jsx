import { createBrowserRouter } from "react-router-dom";
import { routePaths } from "./constants/paths";
import ProtectedRoute from "./components/protectedRoute";

// Auth Pages
import LoginPage from "./components/Auth/LoginPage";
import SignupPage from "./components/Auth/SignupPage";
import ForgetPassword from "./components/Auth/ForgetPassword";
import CreatePassword from "./components/Auth/CreatePassword";

// Layout
import { DashboardLayot } from "./components/Layout/Dashboard/Layout";

// Dashboard Pages
import { DashboardHomePage } from "./pages/Dashboard/Home";
import StrongFitCandidatesPage from "./pages/Dashboard/StrongFitCandidatesPage";
import ProjectForm from "./pages/Dashboard/ProjectFormStepper";
import ProjectList from "./pages/Dashboard/ProjectList";
import EvaluateCandidate from "./pages/Dashboard/EvaluateCandidate";
import ProjectPreview from "./pages/Dashboard/ProjectDetails";
import UploadCandidate from "./pages/Dashboard/UploadContent";
import AnalysisReport from "./pages/Dashboard/AnalysisReport";
import EvaluateForm from "./pages/Dashboard/EvaluateCandidatesForm";
import ProfileDetails from "./pages/Dashboard/ProfileDetails";
import Subscription from "./pages/Dashboard/Subscription";
import EditProject from "./pages/Dashboard/EditProject";
import AllTranscripts from "./pages/Dashboard/AllTranscript";
import TranscriptProfile from "./pages/Dashboard/TranscriptProfile";
import ScreeningQuestions from "./pages/Dashboard/ScreeningQuestions";
import EvaluateTranscript from "./pages/Dashboard/EvaluateTranscript";
import InterviewSchedule from "./pages/Dashboard/InterviewSchedule";
import ChooseProject from "./pages/Dashboard/ChooseProject";
import PaymentPage from "./components/PaymentPage";
import RejectedCandidates from "./pages/Dashboard/RejectedCandidates";
import InterviewScheduler from "./pages/Dashboard/InterviewScheduler";
import VerifyEmail from "./components/Auth/VerifyMail";
import ViewProfileDetails from "./pages/Dashboard/ViewProfileDetails";
import SuccessPage from "./pages/Dashboard/Success";
import SubscriptionSettings from "./pages/Dashboard/SubscriptionSettings";
import Verify2FA from "./components/Auth/Verify2FA";

const router = createBrowserRouter(
  [
    // Public Routes
    { path: routePaths.LoginPage, element: <LoginPage /> },
    { path: routePaths.SignUpPage, element: <SignupPage /> },
    { path: routePaths.ForgetPassword, element: <ForgetPassword /> },
    { path: routePaths.CreatePassword, element: <CreatePassword /> },
    { path: routePaths.VerifyMail, element: <VerifyEmail /> },
    { path: routePaths.Verify2FA, element: <Verify2FA /> },

    // Protected Routes
    {
      path: routePaths.DashboardHomePage,
      element: (
        <ProtectedRoute>
          <DashboardLayot />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <DashboardHomePage /> },
        { path: routePaths.StrongFitCandidates, element: <StrongFitCandidatesPage /> },
        { path: routePaths.CreateProject, element: <ProjectForm /> },
        { path: routePaths.Projects, element: <ProjectList /> },
        { path: routePaths.EvaluateCandidates, element: <EvaluateCandidate /> },
        { path: routePaths.ProjectPreview, element: <ProjectPreview /> },
        { path: routePaths.Upload, element: <UploadCandidate /> },
        { path: routePaths.Analysis, element: <AnalysisReport /> },
        { path: routePaths.EvaluateForm, element: <EvaluateForm /> },
        { path: routePaths.Profile, element: <ProfileDetails /> },
        { path: routePaths.Subscription, element: <Subscription /> },
        { path: routePaths.CheckOut, element: <PaymentPage /> },
        // { path: routePaths.Notifications, element: <Notification /> },
        { path: routePaths.EditProject, element: <EditProject /> },
        { path: routePaths.AllTranscripts, element: <AllTranscripts /> },
        { path: routePaths.TranscriptProfile, element: <TranscriptProfile /> },
        { path: routePaths.ScreeningQuestions, element: <ScreeningQuestions /> },
        { path: routePaths.evaluateTranscript, element: <EvaluateTranscript /> },
        { path: routePaths.InterviesSchedule, element: <InterviewSchedule /> },
        { path: routePaths.ChooseProject, element: <ChooseProject /> },
        { path: routePaths.RejectedCandidates, element: <RejectedCandidates /> },
        { path: routePaths.InterviewScheduler, element: <InterviewScheduler /> },
        { path: routePaths.ViewProfileDetails, element: <ViewProfileDetails /> },
        // for payment
        { path: routePaths.PaymentSuccess, element: <SuccessPage /> },
        { path: routePaths.SubscriptionSetting, element: <SubscriptionSettings /> },
      ],
    },
  ],
  {
    future: {
      v7_startTransition: true,
      v7_relativeSplatPath: true,
    },
  },
);

export const routes = router;

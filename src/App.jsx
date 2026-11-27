import { lazy, Suspense } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { AppProvider } from "./context";
import { DashboardLayout, PublicLayout } from "./components";
import { useApp } from "./AppContext";
import { homeForRole } from "./authPaths";
import { MotionLayer } from "./motion";
import AIChatWidget from "./AIChatWidget";
import "./index.css";
import "./ai-chat.css";
import "./contact-messages.css";

const page = (loadModule, name) =>
  lazy(() => loadModule().then((module) => ({ default: module[name] })));
const LoginPage = page(() => import("./pages/AuthPages"), "LoginPage");
const RegisterPage = page(() => import("./pages/AuthPages"), "RegisterPage");
const VerifyOtpPage = page(() => import("./pages/AuthPages"), "VerifyOtpPage");
const ForgotPasswordPage = page(
  () => import("./pages/AuthPages"),
  "ForgotPasswordPage",
);
const ResetPasswordPage = page(
  () => import("./pages/AuthPages"),
  "ResetPasswordPage",
);
const HomePage = page(() => import("./pages/PublicPages"), "HomePage");
const AboutPage = page(() => import("./pages/PublicPages"), "AboutPage");
const ContactPage = page(() => import("./pages/PublicPages"), "ContactPage");
const EventsPage = page(() => import("./pages/PublicPages"), "EventsPage");
const EventDetailsPage = page(
  () => import("./pages/PublicPages"),
  "EventDetailsPage",
);
const ExhibitorsPage = page(
  () => import("./pages/PublicPages"),
  "ExhibitorsPage",
);
const ExhibitorDetailsPage = page(
  () => import("./pages/PublicPages"),
  "ExhibitorDetailsPage",
);
const SchedulePage = page(() => import("./pages/PublicPages"), "SchedulePage");
const FloorPlanPage = page(
  () => import("./pages/PublicPages"),
  "FloorPlanPage",
);
const FeedbackPage = page(() => import("./pages/PublicPages"), "FeedbackPage");
const AdminOverviewPage = page(
  () => import("./pages/AdminPages"),
  "AdminOverviewPage",
);
const ManageEventsPage = page(
  () => import("./pages/AdminPages"),
  "ManageEventsPage",
);
const EventFormPage = page(() => import("./pages/AdminPages"), "EventFormPage");
const ApplicationsPage = page(
  () => import("./pages/AdminPages"),
  "ApplicationsPage",
);
const BoothManagementPage = page(
  () => import("./pages/AdminPages"),
  "BoothManagementPage",
);
const ScheduleManagementPage = page(
  () => import("./pages/AdminPages"),
  "ScheduleManagementPage",
);
const AnalyticsPage = page(() => import("./pages/AdminPages"), "AnalyticsPage");
const AdminMessagesPage = page(
  () => import("./pages/AdminPages"),
  "AdminMessagesPage",
);
const ExhibitorOverviewPage = page(
  () => import("./pages/PortalPages"),
  "ExhibitorOverviewPage",
);
const CompanyProfilePage = page(
  () => import("./pages/PortalPages"),
  "CompanyProfilePage",
);
const ExpoApplicationsPage = page(
  () => import("./pages/PortalPages"),
  "ExpoApplicationsPage",
);
const ExhibitorBoothPage = page(
  () => import("./pages/PortalPages"),
  "ExhibitorBoothPage",
);
const AttendeeOverviewPage = page(
  () => import("./pages/PortalPages"),
  "AttendeeOverviewPage",
);
const MySchedulePage = page(
  () => import("./pages/PortalPages"),
  "MySchedulePage",
);
const NotificationsPage = page(
  () => import("./pages/PortalPages"),
  "NotificationsPage",
);

function ProtectedDashboard({ role }) {
  const { user } = useApp();
  const location = useLocation();
  if (!user)
    return (
      <Navigate
        to="/login"
        state={{ from: location.pathname, gate: true }}
        replace
      />
    );
  if (user.role !== role)
    return <Navigate to={homeForRole(user.role)} replace />;
  return <DashboardLayout role={role === "organizer" ? "admin" : role} />;
}

// The home page is open for browsing. Every other public destination asks
// visitors to register / log in first, then returns them where they wanted to go.
function RequireAuth({ children }) {
  const { user } = useApp();
  const location = useLocation();
  if (!user)
    return (
      <Navigate
        to="/register"
        state={{ from: `${location.pathname}${location.search}`, gate: true }}
        replace
      />
    );
  return children;
}

const gated = (node) => <RequireAuth>{node}</RequireAuth>;

function AppRoutes() {
  return (
    <Suspense
      fallback={
        <div className="route-loading">
          <span>✳</span>
          <p>Getting the good things ready…</p>
        </div>
      }
    >
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="about" element={gated(<AboutPage />)} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="events" element={gated(<EventsPage />)} />
          <Route path="events/:id" element={gated(<EventDetailsPage />)} />
          <Route path="exhibitors" element={gated(<ExhibitorsPage />)} />
          <Route
            path="exhibitors/:id"
            element={gated(<ExhibitorDetailsPage />)}
          />
          <Route path="schedule" element={gated(<SchedulePage />)} />
          <Route path="floor-plan" element={gated(<FloorPlanPage />)} />
          <Route path="feedback" element={gated(<FeedbackPage />)} />
        </Route>
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="verify-otp" element={<VerifyOtpPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route path="reset-password" element={<ResetPasswordPage />} />
        <Route path="admin" element={<ProtectedDashboard role="organizer" />}>
          <Route index element={<AdminOverviewPage />} />
          <Route path="dashboard" element={<AdminOverviewPage />} />
          <Route path="events" element={<ManageEventsPage />} />
          <Route path="events/new" element={<EventFormPage />} />
          <Route path="events/:id/edit" element={<EventFormPage />} />
          <Route path="applications" element={<ApplicationsPage />} />
          <Route path="booths" element={<BoothManagementPage />} />
          <Route path="schedule" element={<ScheduleManagementPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="messages" element={<AdminMessagesPage />} />
        </Route>
        <Route
          path="exhibitor"
          element={<ProtectedDashboard role="exhibitor" />}
        >
          <Route index element={<ExhibitorOverviewPage />} />
          <Route path="dashboard" element={<ExhibitorOverviewPage />} />
          <Route path="profile" element={<CompanyProfilePage />} />
          <Route path="applications" element={<ExpoApplicationsPage />} />
          <Route path="booth" element={<ExhibitorBoothPage />} />
        </Route>
        <Route path="attendee" element={<ProtectedDashboard role="attendee" />}>
          <Route index element={<AttendeeOverviewPage />} />
          <Route path="dashboard" element={<AttendeeOverviewPage />} />
          <Route path="schedule" element={<MySchedulePage />} />
          <Route path="notifications" element={<NotificationsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <MotionLayer />
        <AIChatWidget />
        <AppRoutes />
      </BrowserRouter>
    </AppProvider>
  );
}

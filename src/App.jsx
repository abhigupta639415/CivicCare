import { lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import AppShell from "./components/AppShell";
import { useAuth } from "./context/AuthContext";
import { ORGANISATION_PATH, SIGN_IN_PATH, getRoleHome } from "./utils/roles";
import Landing from "./pages/Landing";
import InfoPage from "./pages/InfoPage";
import NotFound from "./pages/NotFound";
import RoleChoice from "./pages/account/RoleChoice";
import SignInPage from "./pages/account/SignInPage";

// Everything behind the first page loads when it is opened. The map library alone is larger than
// the rest of the app, and most visits never need it.
const ForgotPassword = lazy(() => import("./pages/account/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/account/ResetPassword"));
const PublicMap = lazy(() => import("./pages/PublicMap"));
const CitizenDashboard = lazy(() => import("./pages/citizen/CitizenDashboard"));
const ReportIssue = lazy(() => import("./pages/citizen/ReportIssue"));
const MyComplaints = lazy(() => import("./pages/citizen/MyComplaints"));
const MunicipalOverview = lazy(() => import("./pages/municipal/MunicipalOverview"));
const AllComplaints = lazy(() => import("./pages/municipal/AllComplaints"));
const AssignDepartments = lazy(() => import("./pages/municipal/AssignDepartments"));
const StaffCodes = lazy(() => import("./pages/municipal/StaffCodes"));
const WorkerTasks = lazy(() => import("./pages/worker/WorkerTasks"));
const CompletedJobs = lazy(() => import("./pages/worker/CompletedJobs"));

function Only({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to={SIGN_IN_PATH[role]} replace />;
  if (user.role !== role) return <Navigate to={getRoleHome(user.role)} replace />;
  return children;
}

const PAGES = {
  citizen: { "": <CitizenDashboard />, report: <ReportIssue />, complaints: <MyComplaints />, map: <PublicMap /> },
  municipal: {
    "": <MunicipalOverview />,
    issues: <AllComplaints />,
    assign: <AssignDepartments />,
    map: <PublicMap />,
    staff: <StaffCodes />,
  },
  electrician: { "": <WorkerTasks />, completed: <CompletedJobs /> },
  fieldworker: { "": <WorkerTasks />, completed: <CompletedJobs /> },
};

const INFO_PAGES = ["about", "help", "accessibility", "privacy", "terms"];

export default function App() {
  const { user } = useAuth();
  const goHome = user && <Navigate to={getRoleHome(user.role)} replace />;

  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={goHome || <Landing />} />
        {Object.entries(SIGN_IN_PATH).map(([role, path]) => (
          <Route key={role} path={path} element={goHome || <SignInPage role={role} />} />
        ))}
        <Route path={ORGANISATION_PATH} element={goHome || <RoleChoice />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/map" element={<PublicMap />} />
        {Object.entries(PAGES).flatMap(([role, pages]) =>
          Object.entries(pages).map(([path, page]) => (
            <Route key={`${role}/${path}`} path={`/${role}/${path}`} element={<Only role={role}>{page}</Only>} />
          ))
        )}
        {INFO_PAGES.map((page) => (
          <Route key={page} path={`/${page}`} element={<InfoPage page={page} />} />
        ))}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
